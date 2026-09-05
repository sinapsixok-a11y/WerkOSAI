/**
 * @license
 * WerkOS - Modal de Firma Rápida por Selector de Operario (Quick-PIN Pad)
 * (Professional Polish Design Theme)
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, UserCheck, Delete, KeyRound, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Operario } from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface PinAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (operario: Operario) => void;
  title?: string;
  description?: string;
  requiredRole?: string;
}

export const PinAuthModal: React.FC<PinAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  title = 'Firma Digital de Operario',
  description = 'Ingresá tu PIN de 4 dígitos para autorizar y firmar esta acción en el registro inalterable.',
  requiredRole,
}) => {
  const store = werkosStore.getState();
  const operarios = store.operarios.filter((op) => op.activo);
  
  const [selectedOperarioId, setSelectedOperarioId] = useState<string>(
    store.activeOperario?.id || operarios[0]?.id || ''
  );
  const [pin, setPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const selectedOperario = operarios.find((op) => op.id === selectedOperarioId);

  const handleNumberClick = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      setErrorMsg('');
      if (newPin.length === 4) {
        verify(newPin);
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setErrorMsg('');
  };

  const handleClear = () => {
    setPin('');
    setErrorMsg('');
  };

  const verify = (pinToTest: string) => {
    const result = werkosStore.verifyOperarioPin(selectedOperarioId, pinToTest);
    if (result.success && result.operario) {
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setPin('');
        onSuccess(result.operario!);
        onClose();
      }, 500);
    } else {
      setErrorMsg(result.error || 'PIN incorrecto');
      setPin('');
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-slate-900 text-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/40 border border-indigo-500/50 flex items-center justify-center text-indigo-300">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight leading-none text-white">
                    {title}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Terminal compartida de mostrador / taller
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors"
                aria-label="Cerrar modal"
              >
                <span className="text-xl font-light leading-none">&times;</span>
              </button>
            </div>
          </div>

          <div className="p-4 space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              {description}
            </p>

            {/* Selector de Operarios */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Seleccionar Operario Activo:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {operarios.map((op) => {
                  const isSelected = op.id === selectedOperarioId;
                  return (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => {
                        setSelectedOperarioId(op.id);
                        setPin('');
                        setErrorMsg('');
                      }}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 shadow-2xs'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className="w-7 h-7 rounded-md flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-xs"
                        style={{ backgroundColor: op.avatar_color }}
                      >
                        {op.nombre.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {op.nombre}
                        </div>
                        <div className="text-[10px] text-slate-500 capitalize truncate">
                          {op.rol.replace('_', ' ')}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PIN Indicator dots */}
            <div className="flex flex-col items-center justify-center py-1">
              <div className="text-xs text-slate-500 mb-2 font-medium">
                PIN de 4 dígitos ({selectedOperario?.nombre.split(' ')[0]})
              </div>
              <div className="flex items-center gap-3">
                {[0, 1, 2, 3].map((idx) => {
                  const isFilled = pin.length > idx;
                  return (
                    <div
                      key={idx}
                      className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                        isSuccess
                          ? 'bg-emerald-500 scale-110'
                          : isFilled
                          ? 'bg-indigo-600 scale-110 shadow-xs'
                          : 'border-2 border-slate-300 bg-slate-100'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Status / Error feedback */}
              <div className="h-5 mt-2 text-center">
                {isSuccess ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Firma validada correctamente
                  </span>
                ) : errorMsg ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                    <ShieldAlert className="w-3.5 h-3.5" /> {errorMsg}
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    PIN demo: Maximiliano: 1234 | Carlos: 4321 | Valeria: 7788
                  </span>
                )}
              </div>
            </div>

            {/* Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleNumberClick(num)}
                  className="h-11 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 font-semibold text-base transition-transform flex items-center justify-center cursor-pointer shadow-2xs"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={handleClear}
                className="h-11 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 active:scale-95 text-slate-600 font-medium text-xs transition-colors flex items-center justify-center cursor-pointer"
              >
                LIMPIAR
              </button>
              <button
                type="button"
                onClick={() => handleNumberClick('0')}
                className="h-11 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 font-semibold text-base transition-transform flex items-center justify-center cursor-pointer shadow-2xs"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="h-11 rounded-lg bg-slate-100 hover:bg-amber-50 hover:text-amber-700 active:scale-95 text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
                aria-label="Borrar dígito"
              >
                <Delete className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-slate-50 border-t border-slate-200 px-4 py-2.5 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              Auditado por WerkOS Security Kernel
            </span>
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-md hover:bg-slate-200/60 cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
