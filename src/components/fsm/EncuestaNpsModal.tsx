/**
 * @license
 * WerkOS - Módulo Encuesta de Satisfacción Automatizada (NPS) (FSM)
 * Puntuación por estrellas, filtro inteligente para Google Maps 5⭐ y alertas tempranas de calidad
 */

import React, { useState } from 'react';
import {
  Star,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  User,
  Calendar,
  Send,
  X,
  TrendingUp,
  Award,
  ShieldAlert,
} from 'lucide-react';
import { EncuestaNpsObra } from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface EncuestaNpsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedEncuestaId?: string;
}

export const EncuestaNpsModal: React.FC<EncuestaNpsModalProps> = ({
  isOpen,
  onClose,
  selectedEncuestaId,
}) => {
  const [activeTab, setActiveTab] = useState<'metricas' | 'simulador_cliente' | 'historial'>('metricas');
  const [selectedEncuesta, setSelectedEncuesta] = useState<EncuestaNpsObra | null>(null);

  // Simulator state for customer feedback
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const encuestas = werkosStore.getTenantEncuestasNps();
  const currentTenant = werkosStore.getCurrentTenant();

  // Metrics calculation
  const totalRespuestas = encuestas.filter((e) => e.estado === 'respondida').length;
  const promotores = encuestas.filter((e) => e.nps_categoria === 'promotor' && e.estado === 'respondida').length;
  const detractores = encuestas.filter((e) => e.nps_categoria === 'detractor' && e.estado === 'respondida').length;
  const neutros = encuestas.filter((e) => e.nps_categoria === 'neutro' && e.estado === 'respondida').length;

  const npsScore = totalRespuestas > 0
    ? Math.round(((promotores - detractores) / totalRespuestas) * 100)
    : 100;

  const avgStars = totalRespuestas > 0
    ? (encuestas.filter(e => e.estado === 'respondida').reduce((sum, e) => sum + e.puntuacion_estrellas, 0) / totalRespuestas).toFixed(1)
    : '5.0';

  const positiveTagsCatalog = [
    'Puntualidad británica',
    'Prolijidad y limpieza',
    'Excelente caída de tela',
    'Asesoramiento impecable',
    'Instalación rápida',
    'Mecanismo suave',
  ];

  const negativeTagsCatalog = [
    'Demora en el horario',
    'Polvillo al agujerear',
    'Cadena algo dura',
    'Faltó un soporte',
    'Demora en entrega',
  ];

  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmitResponse = (e: React.FormEvent) => {
    e.preventDefault();
    const target = selectedEncuesta || encuestas[0];
    if (!target) return;

    werkosStore.responderEncuestaNps(
      target.id,
      rating,
      feedbackText || undefined,
      rating >= 4 ? selectedTags : undefined,
      rating < 4 ? selectedTags : undefined
    );

    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-4.5 text-white flex items-center justify-between border-b border-indigo-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center">
              <Star className="w-5 h-5 text-amber-300 fill-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Encuesta de Satisfacción Automatizada (NPS)
                </h2>
                <span className="px-2 py-0.5 text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                  FSM Calidad
                </span>
              </div>
              <p className="text-xs text-indigo-200/80">
                Disparo automático por WhatsApp al finalizar colocación • Redirección a Google Maps 5⭐ y alertas de taller.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stats Strip */}
        <div className="bg-slate-900 text-white px-6 py-3.5 border-b border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">NPS Score Global</span>
            <strong className="text-lg text-emerald-400 font-extrabold">+{npsScore}</strong>
            <span className="text-[10px] text-slate-400 block">(Nivel de Excelencia)</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Promedio Estrellas</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <strong className="text-lg text-amber-400 font-extrabold">{avgStars}</strong>
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-3 h-3 fill-amber-400" />
                ))}
              </div>
            </div>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Promotores (4-5 ⭐)</span>
            <strong className="text-lg text-indigo-300 font-extrabold">{promotores} ({totalRespuestas > 0 ? Math.round((promotores/totalRespuestas)*100) : 100}%)</strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Alertas Detractor (1-3 ⭐)</span>
            <strong className={`text-lg font-extrabold ${detractores > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
              {detractores} alertas
            </strong>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('metricas')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'metricas' ? 'bg-white text-indigo-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Métricas & Calidad ({encuestas.length})
            </button>
            <button
              onClick={() => {
                if (!selectedEncuesta && encuestas.length > 0) setSelectedEncuesta(encuestas[0]);
                setSubmitted(false);
                setActiveTab('simulador_cliente');
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'simulador_cliente' ? 'bg-white text-indigo-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Simular Encuesta Cliente
            </button>
            <button
              onClick={() => setActiveTab('historial')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'historial' ? 'bg-white text-indigo-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Respuestas Recientes
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {/* TAB 1: METRICAS Y CALIDAD */}
          {activeTab === 'metricas' && (
            <div className="space-y-6">
              {/* How it works banner */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4.5 rounded-2xl border border-indigo-100 flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="text-xs text-indigo-950 space-y-1">
                  <h4 className="font-bold text-sm">Flujo de Retención & Reputación Automatizada</h4>
                  <p className="leading-relaxed text-indigo-900/80">
                    Apenas el instalador finaliza el check-out en obra, WerkOS envía un WhatsApp con la encuesta de 1 solo clic:
                    si califica <strong>5 estrellas</strong>, se le invita a dejar su reseña en Google Maps para multiplicar clientes.
                    Si califica <strong>1 a 3 estrellas</strong>, se dispara una alerta roja urgente para subsanar el reclamo antes de que se convierta en una mala reseña.
                  </p>
                </div>
              </div>

              {/* Breakdown cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Ranking de Instaladores */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-500" />
                    Índice de Satisfacción por Instalador
                  </h4>
                  <div className="space-y-3 text-xs">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center">
                          EM
                        </div>
                        <div>
                          <strong className="text-slate-900 block">Esteban Martínez</strong>
                          <span className="text-slate-400 text-[11px]">Instalador Senior</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-extrabold text-emerald-600">4.9 ⭐</span>
                        <span className="text-[10px] text-slate-400 block">18 obras (100% promotor)</span>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center">
                          LF
                        </div>
                        <div>
                          <strong className="text-slate-900 block">Lucas Fernández</strong>
                          <span className="text-slate-400 text-[11px]">Técnico Motorizaciones</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-extrabold text-emerald-600">4.8 ⭐</span>
                        <span className="text-[10px] text-slate-400 block">12 obras (92% promotor)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lo más valorado por los clientes */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <ThumbsUp className="w-4 h-4 text-emerald-500" />
                    Atributos Más Elogiados
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold">
                      ✓ Puntualidad británica (94%)
                    </span>
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold">
                      ✓ Prolijidad y limpieza al perforar (91%)
                    </span>
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold">
                      ✓ Caída perfecta de la tela (89%)
                    </span>
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold">
                      ✓ Mecanismo suave y silencioso (86%)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SIMULADOR CLIENTE */}
          {activeTab === 'simulador_cliente' && (
            <div className="max-w-md mx-auto bg-slate-900 p-4 rounded-3xl shadow-2xl border-4 border-slate-800">
              <div className="bg-slate-50 rounded-2xl overflow-hidden shadow-inner text-slate-900 min-h-[560px] flex flex-col justify-between p-5">
                {submitted ? (
                  <div className="space-y-5 text-center my-auto py-8">
                    {rating === 5 ? (
                      <div className="space-y-4">
                        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          ¡Muchas Gracias por tu Calificación de 5 Estrellas!
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Nos alegra enormemente que hayas quedado 100% conforme con tus nuevas cortinas. ¿Nos ayudarías dejando tu recomendación en Google?
                        </p>

                        <a
                          href="https://maps.google.com"
                          target="_blank"
                          rel="noreferrer"
                          className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                        >
                          <Star className="w-4 h-4 fill-white" />
                          Dejar Reseña en Google Maps (1 Clic)
                        </a>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-sm">
                          <ShieldAlert className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          Gracias por tu Sinceridad
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Lamentamos que la experiencia no haya sido perfecta. Nuestro responsable de calidad ya recibió tu reporte para comunicarse contigo hoy mismo.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleSubmitResponse} className="space-y-4">
                    {/* Header */}
                    <div className="text-center space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-600">
                        {currentTenant.nombre_comercial}
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900">
                        ¿Cómo fue tu experiencia de instalación?
                      </h3>
                      <p className="text-xs text-slate-500">
                        Orden #{selectedEncuesta?.pedido_numero || '2026-0042'} • {selectedEncuesta?.cliente_nombre || 'Cliente'}
                      </p>
                    </div>

                    {/* Interactive Star Rating */}
                    <div className="flex items-center justify-center gap-2 py-3">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const isFilled = (hoverRating || rating) >= star;
                        return (
                          <button
                            key={star}
                            type="button"
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                            className="p-1 transition-transform hover:scale-125 focus:outline-none"
                          >
                            <Star
                              className={`w-9 h-9 ${
                                isFilled
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-300'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>

                    <div className="text-center text-xs font-bold text-slate-700">
                      {rating === 5 && '⭐️⭐️⭐️⭐️⭐️ ¡Excelente, superó mis expectativas!'}
                      {rating === 4 && '⭐️⭐️⭐️⭐️ Muy buena instalación'}
                      {rating === 3 && '⭐️⭐️⭐️ Aceptable, con algunos detalles'}
                      {rating <= 2 && '⚠️ Insatisfecho con el trabajo'}
                    </div>

                    {/* Tag Selection */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold text-slate-600 text-center">
                        {rating >= 4 ? '¿Qué fue lo que más te gustó?' : '¿Qué aspectos deberíamos mejorar?'}
                      </label>
                      <div className="flex flex-wrap gap-1.5 justify-center">
                        {(rating >= 4 ? positiveTagsCatalog : negativeTagsCatalog).map((t) => {
                          const isSel = selectedTags.includes(t);
                          return (
                            <button
                              key={t}
                              type="button"
                              onClick={() => handleToggleTag(t)}
                              className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors ${
                                isSel
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {t}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Feedback Comment */}
                    <div>
                      <textarea
                        rows={2}
                        placeholder="Dejanos un comentario o sugerencia adicional..."
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      Enviar Mi Calificación
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: HISTORIAL DE RESPUESTAS */}
          {activeTab === 'historial' && (
            <div className="space-y-3">
              {encuestas.map((e) => (
                <div
                  key={e.id}
                  className="bg-white p-4.5 rounded-xl border border-slate-200 flex items-start justify-between gap-4 text-xs"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">#{e.pedido_numero}</span>
                      <span className="text-slate-500">• {e.cliente_nombre}</span>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        e.nps_categoria === 'promotor'
                          ? 'bg-emerald-100 text-emerald-800'
                          : e.nps_categoria === 'neutro'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {e.nps_categoria.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-amber-400 py-0.5">
                      {[1, 2, 3, 4, 5].map((st) => (
                        <Star
                          key={st}
                          className={`w-3.5 h-3.5 ${
                            st <= e.puntuacion_estrellas ? 'fill-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                      <span className="text-slate-700 font-bold text-xs ml-1">
                        ({e.puntuacion_estrellas || 5}/5)
                      </span>
                    </div>

                    {e.feedback_texto && (
                      <p className="text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100 italic">
                        "{e.feedback_texto}"
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1">
                      <span>Instalador: <strong>{e.operario_instalador_nombre}</strong></span>
                      {e.fecha_respuesta && (
                        <span>Respondido: {new Date(e.fecha_respuesta).toLocaleDateString('es-AR')}</span>
                      )}
                      {e.redirigido_google_maps && (
                        <span className="text-emerald-600 font-semibold flex items-center gap-1">
                          ✓ Derivado a Google Maps 5⭐
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
