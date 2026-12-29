import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Send } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { ROLE_LABELS } from '../types/domain';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  confidence?: 'high' | 'medium' | 'low';
  needsHumanFollowup?: boolean;
  suggestedAction?: string;
}

const STARTER_PROMPTS = [
  '¿Quiénes son Félix Vélez y Maritza?',
  '¿Cuáles son los tres productos principales?',
  '¿Cómo funciona la Academia Digital y sus 5 niveles?',
  '¿Cómo obtengo y comparto mi enlace de invitación?',
  '¿Cuál es el precio oficial de Doble X?',
];

export function AssistantPage() {
  const {
    userProfile,
    siteContent,
    brandValues,
    products,
    courses,
    lessons,
    knowledgeBase,
    logUnansweredQuestion,
    navigate,
  } = usePlatform();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hola, soy el Asistente Virtual de Félix Vélez Nutrición y Bienestar. Estoy disponible las 24 horas para orientarte sobre nuestra historia, valores, los tres productos principales, la Academia Digital y el sistema de duplicación. Solo respondo con base en la información oficial aprobada.',
      confidence: 'high',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const knowledgeContext = useMemo(() => {
    const sections: string[] = [];
    sections.push(
      `HISTORIA: ${siteContent.story?.title || ''}\n${siteContent.story?.body || ''}\n${siteContent.story?.secondaryBody || ''}`,
    );
    sections.push(
      `VISIÓN: ${siteContent.vision?.title || ''}\n${siteContent.vision?.body || ''}`,
    );
    sections.push(
      `VALORES: ${brandValues
        .filter((v) => v.active)
        .map((v) => `${v.title} (${v.description})`)
        .join('; ')}`,
    );
    sections.push(
      `PRODUCTOS PRINCIPALES:\n${products
        .filter((p) => p.active)
        .map(
          (p) =>
            `- ${p.name}: ${p.description} | Nutrición: ${p.nutritionalInfo || 'Pendiente'} | Ingredientes: ${p.ingredients || 'Pendiente'} | Uso: ${p.usageInstructions || 'Según empaque oficial'} | Precio oficial: ${p.officialPrice || 'Pendiente de confirmación oficial'}`,
        )
        .join('\n')}`,
    );
    sections.push(
      `ACADEMIA DIGITAL:\n${courses
        .filter((c) => c.active)
        .map((c) => {
          const cl = lessons
            .filter((l) => l.active && l.courseId === c.id)
            .map((l) => l.title)
            .join(', ');
          return `- ${c.title} (${c.access === 'free' ? 'acceso libre' : 'usuarios registrados'}): ${cl}`;
        })
        .join('\n')}`,
    );
    sections.push(
      `PREGUNTAS FRECUENTES Y BASE APROBADA:\n${knowledgeBase
        .filter((k) => k.active)
        .map((k) => `[${k.category} | ${k.audience}] P: ${k.question}\nR: ${k.answer}`)
        .join('\n\n')}`,
    );
    return sections.join('\n\n').slice(0, 22000);
  }, [brandValues, courses, knowledgeBase, lessons, products, siteContent]);

  const sendMessage = async (textToSend?: string) => {
    const cleanText = (textToSend ?? input).trim();
    if (!cleanText || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: cleanText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleanText,
          history: messages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          userRole: userProfile?.role || 'visitor',
          userName: userProfile?.displayName,
          knowledgeContext,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'No fue posible obtener respuesta del asistente.');
        return;
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        confidence: data.confidence,
        needsHumanFollowup: data.needsHumanFollowup,
        suggestedAction: data.suggestedAction,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (data.unansweredQuestion) {
        await logUnansweredQuestion(
          data.unansweredQuestion,
          userProfile?.role || 'visitor',
        );
      }

      window.setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 60);
    } catch {
      setError('Ocurrió un error de conexión al consultar al asistente virtual.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Guidance Panel */}
        <aside className="lg:col-span-4 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#B59449] mb-2">
              Atención automatizada 24/7
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold text-[#141D19] tracking-tight mb-3">
              Asistente Virtual
            </h1>
            <p className="text-sm text-[#525D57] leading-relaxed">
              Perfil actual:{' '}
              <strong className="text-[#141D19] font-medium">
                {userProfile ? ROLE_LABELS[userProfile.role] : 'Visitante'}
              </strong>
              . Las respuestas se adaptan a tu etapa y se fundamentan exclusivamente en la base de conocimiento administrada por Félix y Maritza.
            </p>
          </div>

          <div className="border-t border-[#E4E1D8] pt-5">
            <p className="text-xs font-semibold text-[#141D19] mb-3">
              Preguntas sugeridas
            </p>
            <div className="space-y-2">
              {STARTER_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="w-full text-left px-3.5 py-2.5 bg-white border border-[#E4E1D8] text-xs text-[#141D19] hover:border-[#1A4331] transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#F3F1EB] border border-[#E4E1D8] p-4 text-xs text-[#525D57] leading-relaxed">
            <p className="font-semibold text-[#141D19] mb-1">
              Límites de responsabilidad
            </p>
            <p>
              No emite diagnósticos médicos, no inventa ingredientes ni precios no cargados, no garantiza ingresos ni resultados y registra cualquier pregunta sin respuesta para que Félix la revise en el Panel Administrativo.
            </p>
          </div>
        </aside>

        {/* Right Chat Workspace */}
        <div className="lg:col-span-8 border border-[#E4E1D8] bg-white flex flex-col h-[640px]">
          <div className="px-6 py-4 border-b border-[#E4E1D8] flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#141D19]">
                Asistente Virtual — Félix Vélez Nutrición y Bienestar
              </p>
              <p className="text-xs text-[#525D57]">
                Base oficial verificada · Español
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('home', { hash: 'registro' })}
              className="text-xs font-medium text-[#1A4331] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contactar representante
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#FAF9F6]/60">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-4 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#1A4331] text-white'
                      : 'bg-white border border-[#E4E1D8] text-[#141D19]'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                  {msg.role === 'assistant' && msg.needsHumanFollowup && (
                    <div className="mt-3 pt-3 border-t border-[#E4E1D8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#525D57]">
                      <span>Pregunta derivada para revisión de Félix y Maritza.</span>
                      <button
                        type="button"
                        onClick={() => navigate('home', { hash: 'registro' })}
                        className="inline-flex items-center gap-1 font-medium text-[#1A4331] hover:underline cursor-pointer"
                      >
                        Dejar mis datos
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#E4E1D8] px-4 py-3 text-xs text-[#525D57]">
                  Consultando la base de conocimiento oficial...
                </div>
              </div>
            )}
            {error && (
              <div className="p-3 bg-[#FDF2F2] border border-[#F5C6C6] text-xs text-[#991B1B]">
                {error}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-[#E4E1D8] bg-white flex gap-3"
          >
            <input
              type="text"
              value={input}
              maxLength={800}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu pregunta sobre productos, historia, academia o duplicación..."
              className="flex-1 px-4 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] focus:border-[#1A4331] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#123023] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              Enviar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
