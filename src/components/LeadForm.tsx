import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { FIELD_LIMITS } from '../types/domain';

interface LeadFormProps {
  source?: string;
  defaultInterest?: string;
  title?: string;
  subtitle?: string;
  compact?: boolean;
  onSuccess?: () => void;
}

const INTEREST_OPTIONS = [
  'Conocer los tres productos principales',
  'Doble X',
  'Producto para el Bienestar de las Articulaciones',
  'Producto para el Sistema Inmunológico y Vitamina C',
  'Conocer la oportunidad de negocio',
  'Comenzar la Academia Digital',
  'Hablar con Félix Vélez o Maritza',
];

export function LeadForm({
  source = 'formulario_web_principal',
  defaultInterest = 'Conocer la oportunidad de negocio',
  title = 'Solicita información y comienza tu recorrido',
  subtitle = 'Tus datos quedan guardados de forma privada para que Félix Vélez, Maritza o la persona que te invitó puedan darte seguimiento.',
  compact = false,
  onSuccess,
}: LeadFormProps) {
  const { submitLead, activeReferrer, showToast } = usePlatform();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [interest, setInterest] = useState(defaultInterest);
  const [invitedBy, setInvitedBy] = useState(activeReferrer?.ownerName || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!firstName.trim() || !lastName.trim()) {
      setError('Por favor ingresa tu nombre y apellido.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Por favor ingresa un correo electrónico válido.');
      return;
    }
    if (phone.trim().length < 6) {
      setError('Por favor ingresa un número de teléfono válido.');
      return;
    }
    if (!country.trim() || !city.trim()) {
      setError('Por favor indica tu país y ciudad.');
      return;
    }

    setSubmitting(true);
    try {
      await submitLead({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        country: country.trim(),
        city: city.trim(),
        interest,
        referrerCode: activeReferrer?.code || '',
        referrerName: activeReferrer?.ownerName || invitedBy.trim() || 'Directo',
        source,
        notes: notes.trim(),
      });
      setSubmitted(true);
      showToast('Registro enviado correctamente.');
      if (onSuccess) onSuccess();
    } catch {
      setError('No se pudo guardar tu solicitud en este momento. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="border border-[#E4E1D8] bg-white p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#1A4331] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#141D19] mb-2">
              Gracias por registrarte, {firstName}.
            </h3>
            <p className="text-sm text-[#525D57] leading-relaxed mb-4">
              Tu información quedó registrada como <strong className="font-semibold text-[#141D19]">Nuevo prospecto</strong> en nuestra base de datos segura. También generamos una solicitud de bienvenida pendiente de envío (el envío automático por correo o WhatsApp Business se activará cuando el administrador conecte un proveedor oficial).
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setFirstName('');
                setLastName('');
                setEmail('');
                setPhone('');
                setCountry('');
                setCity('');
                setNotes('');
              }}
              className="text-sm font-medium text-[#1A4331] underline underline-offset-4 cursor-pointer"
            >
              Enviar otra solicitud
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? 'space-y-4' : 'border border-[#E4E1D8] bg-white p-6 sm:p-8 space-y-5'}>
      {!compact && (
        <div className="pb-4 border-b border-[#E4E1D8]">
          <h3 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#141D19] mb-2">
            {title}
          </h3>
          <p className="text-sm text-[#525D57] leading-relaxed">{subtitle}</p>
        </div>
      )}

      {error && (
        <div className="p-3 bg-[#FDF2F2] border border-[#F5C6C6] text-xs text-[#991B1B]" role="alert">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#141D19] mb-1.5">Nombre *</label>
          <input
            type="text"
            required
            maxLength={FIELD_LIMITS.name}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Tu nombre"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] text-[#141D19] focus:border-[#1A4331] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#141D19] mb-1.5">Apellido *</label>
          <input
            type="text"
            required
            maxLength={FIELD_LIMITS.name}
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Tu apellido"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] text-[#141D19] focus:border-[#1A4331] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#141D19] mb-1.5">Correo electrónico *</label>
          <input
            type="email"
            required
            maxLength={FIELD_LIMITS.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] text-[#141D19] focus:border-[#1A4331] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#141D19] mb-1.5">Teléfono / WhatsApp *</label>
          <input
            type="tel"
            required
            maxLength={FIELD_LIMITS.phone}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 555 000 0000"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] text-[#141D19] focus:border-[#1A4331] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#141D19] mb-1.5">País *</label>
          <input
            type="text"
            required
            maxLength={FIELD_LIMITS.location}
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Ej. Estados Unidos, Colombia, México"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] text-[#141D19] focus:border-[#1A4331] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#141D19] mb-1.5">Ciudad *</label>
          <input
            type="text"
            required
            maxLength={FIELD_LIMITS.location}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Tu ciudad"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] text-[#141D19] focus:border-[#1A4331] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#141D19] mb-1.5">Interés principal *</label>
          <select
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] text-[#141D19] focus:border-[#1A4331] focus:outline-none"
          >
            {INTEREST_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#141D19] mb-1.5">¿Quién te invitó?</label>
          <input
            type="text"
            maxLength={FIELD_LIMITS.displayName}
            value={activeReferrer ? `${activeReferrer.ownerName} (${activeReferrer.code})` : invitedBy}
            readOnly={Boolean(activeReferrer)}
            onChange={(e) => setInvitedBy(e.target.value)}
            placeholder="Nombre de la persona (opcional)"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] text-[#141D19] read-only:bg-[#F3F1EB] focus:border-[#1A4331] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#141D19] mb-1.5">Mensaje o consulta adicional (opcional)</label>
        <textarea
          rows={3}
          maxLength={FIELD_LIMITS.notes}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Cuéntanos brevemente qué información necesitas..."
          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] text-[#141D19] focus:border-[#1A4331] focus:outline-none resize-y"
        />
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#525D57]">
          Tus datos se resguardan de forma privada y solo los ve la administración autorizada.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#123023] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {submitting ? 'Guardando...' : 'Enviar registro'}
        </button>
      </div>
    </form>
  );
}
