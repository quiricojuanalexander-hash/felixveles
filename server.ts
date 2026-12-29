import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { v2 as cloudinary } from 'cloudinary';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(800),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(2500),
      }),
    )
    .max(12)
    .optional(),
  userRole: z.enum(['visitor', 'prospect', 'client', 'partner', 'admin', 'superadmin']).default('visitor'),
  userName: z.string().max(120).optional(),
  knowledgeContext: z.string().max(24000).optional(),
});

const assistantResponseSchema = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'Respuesta clara, cordial, profesional y fiel exclusivamente a la base de conocimiento proporcionada, en español.',
    },
    confidence: {
      type: 'string',
      enum: ['high', 'medium', 'low'],
      description: 'Nivel de certeza basado estrictamente en la información aprobada proporcionada.',
    },
    needsHumanFollowup: {
      type: 'boolean',
      description: 'true si la pregunta excede la base de conocimiento, pide precios no confirmados, asesoría médica o contacto con Félix/Maritza.',
    },
    suggestedAction: {
      type: 'string',
      description: 'Acción breve sugerida dentro de la plataforma (ej. "Explorar Academia", "Ver Productos", "Contactar a un representante"). Vacío si no aplica.',
    },
    unansweredQuestion: {
      type: 'string',
      description: 'Si no se pudo responder con certeza usando la base de conocimiento, repite la pregunta concisa para que Félix la revise. Vacío si sí se respondió.',
    },
  },
  required: ['reply', 'confidence', 'needsHumanFollowup', 'suggestedAction', 'unansweredQuestion'],
} as const;

app.get('/api/integrations/status', (_req, res) => {
  res.json({
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    emailProviderConfigured: Boolean(process.env.EMAIL_WEBHOOK_URL || process.env.SMTP_HOST),
    whatsappProviderConfigured: Boolean(process.env.WHATSAPP_BUSINESS_TOKEN && process.env.WHATSAPP_PHONE_ID),
    cloudinaryConfigured: Boolean(process.env.CLOUDINARY_URL && !process.env.CLOUDINARY_URL.includes('YOUR_API_KEY')),
  });
});

app.post('/api/assistant/chat', async (req, res) => {
  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Solicitud inválida. Verifica que tu mensaje no esté vacío ni supere los 800 caracteres.',
    });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'El asistente virtual no tiene configurada la clave de Gemini API en el servidor.',
    });
    return;
  }

  const { message, history = [], userRole, userName, knowledgeContext = '' } = parsed.data;

  const roleGuidance: Record<string, string> = {
    visitor: 'La persona es un visitante nuevo. Explica con claridad y calidez quiénes son Félix y Maritza, la visión, valores, productos principales y cómo registrarse o comenzar el embudo.',
    prospect: 'La persona es un prospecto registrado. Oriéntala sobre el recorrido inicial, los productos, la oportunidad de negocio responsable y cómo avanzar al Nivel 1 de la Academia.',
    client: 'La persona es un cliente interesado en nutrición y bienestar. Prioriza información nutricional aprobada, uso responsable según indicaciones oficiales y cómo resolver dudas con un representante.',
    partner: 'La persona es un socio en formación o activo. Oriéntala sobre los 5 niveles de la Academia Digital, cómo prospectar, vender con ética, promover en redes y compartir su enlace personal de invitación.',
    admin: 'La persona es administrador de la plataforma. Puedes responder con perspectiva operativa sobre la academia, los contenidos y la base de conocimiento.',
    superadmin: 'La persona es superadministrador de la plataforma. Puedes responder con perspectiva operativa sobre la academia, los contenidos y la base de conocimiento.',
  };

  const systemInstruction = `Eres el "Asistente Virtual — Félix Vélez Nutrición y Bienestar", disponible las 24 horas.
Tu propósito es orientar con profesionalismo, calidez, honestidad y respeto a visitantes, prospectos, clientes y socios.

Perfil actual del usuario: ${userRole}${userName ? ` (${userName})` : ''}.
Orientación según perfil: ${roleGuidance[userRole] || roleGuidance.visitor}

REGLAS OBLIGATORIAS E INQUEBRANTABLES:
1. Responde ÚNICAMENTE en español natural, claro, amable y profesional.
2. Basa tus respuestas EXCLUSIVAMENTE en la BASE DE CONOCIMIENTO OFICIAL incluida abajo.
3. NUNCA inventes ingredientes, estudios científicos, precios, descuentos, planes de compensación, comisiones, rangos ni testimonios.
4. NUNCA hagas diagnósticos médicos, ni recomiendes tratamientos, ni prometas curaciones ni resultados garantizados de salud o económicos.
5. Distingue con claridad entre información nutricional general aprobada, testimonios personales autorizados y afirmaciones comerciales.
6. Si una pregunta pide datos que NO están en la base de conocimiento (por ejemplo precios oficiales no cargados, composiciones exactas ausentes, dudas médicas personales o reglas de comisiones), dilo con total transparencia, marca confidence como "low", needsHumanFollowup como true, coloca la pregunta en unansweredQuestion e invita a contactar directamente con Félix Vélez, Maritza o su representante.
7. Nunca menciones plataformas técnicas internas ni nombres de modelos de IA.

BASE DE CONOCIMIENTO OFICIAL:
${knowledgeContext || 'Sin base adicional proporcionada.'}`;

  const historyText = history
    .map((turn) => `${turn.role === 'user' ? 'Usuario' : 'Asistente'}: ${turn.text}`)
    .join('\n');

  const inputPrompt = historyText
    ? `Historial reciente de conversación:\n${historyText}\n\nNueva pregunta del usuario:\n${message}`
    : message;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputPrompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: assistantResponseSchema,
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'El asistente no devolvió una respuesta válida. Intenta nuevamente.' });
      return;
    }

    const structured = JSON.parse(rawText);
    res.json({
      reply: String(structured.reply || ''),
      confidence: ['high', 'medium', 'low'].includes(structured.confidence) ? structured.confidence : 'medium',
      needsHumanFollowup: Boolean(structured.needsHumanFollowup),
      suggestedAction: structured.suggestedAction ? String(structured.suggestedAction) : '',
      unansweredQuestion: structured.unansweredQuestion ? String(structured.unansweredQuestion) : '',
    });
  } catch (err) {
    console.error('Gemini assistant error:', err);
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
      res.status(502).json({ error: 'Error de autorización con la clave de Gemini API. Revisa Settings > Secrets.' });
      return;
    }
    res.status(502).json({ error: 'No fue posible conectar con el asistente virtual en este momento. Intenta de nuevo en unos segundos.' });
  }
});

cloudinary.config({ secure: true });

app.post('/api/cloudinary/signature', (req, res) => {
  const cloudName = cloudinary.config().cloud_name;
  const apiKey = cloudinary.config().api_key;

  if (!process.env.CLOUDINARY_URL || !cloudName || !apiKey) {
    res.status(503).json({ error: 'Cloudinary no está configurado en el servidor.' });
    return;
  }

  const requestedFolder = typeof req.body?.folder === 'string' ? req.body.folder.trim() : '';
  const folder = requestedFolder.replace(/[^a-zA-Z0-9/_-]/g, '').replace(/^\/+|\/+$/g, '') || 'felix-velez';
  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, cloudinary.config().api_secret || '');

  res.json({ cloudName, apiKey, timestamp, signature, folder });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Ruta API no encontrada.' });
        return;
      }
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Félix Vélez Nutrición y Bienestar server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
