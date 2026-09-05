/**
 * @license
 * WerkOS - Directorio y Base de Datos Integral de Contactos (CRM 360°)
 * Gestión unificada de Clientes, Profesionales (Arquitectos/Decoradores), Proveedores y Colaboradores.
 * Con soporte para datos fundamentales, profesional referido, campos dinámicos y registro de comunicaciones/historial.
 */

import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Plus,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  Edit2,
  Trash2,
  Eye,
  MessageSquare,
  CheckCircle2,
  Sparkles,
  Download,
  X,
  UserCheck,
  UserPlus,
  Calendar,
  Percent,
  Building2,
  Scissors,
  Truck,
  FileText,
  Clock,
  Send,
  Link as LinkIcon,
  Tag,
  Share2,
  PlusCircle,
  HelpCircle,
  FolderOpen,
  DollarSign,
  ArrowRight,
  ShieldCheck,
  MessageCircle,
  Compass,
} from 'lucide-react';
import {
  Contacto,
  TipoContacto,
  CategoriaRolContacto,
  CondicionIva,
  Pedido,
  TransaccionCaja,
  CampoPersonalizado,
  RegistroComunicacion,
  TipoRegistroComunicacion,
} from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface ContactosManagerProps {
  onSelectContactoForQuote?: (contactoId: string) => void;
  onSelectContactoForPipeline?: (contactoId: string) => void;
}

export const ContactosManager: React.FC<ContactosManagerProps> = ({
  onSelectContactoForQuote,
  onSelectContactoForPipeline,
}) => {
  const store = werkosStore.getState();
  const { contactos, pedidos, transacciones, activeOperario } = store;

  // Filter & Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState<'todas' | CategoriaRolContacto>('todas');
  const [selectedSubTipo, setSelectedSubTipo] = useState<string>('todos');
  const [selectedCondicionIva, setSelectedCondicionIva] = useState<string>('todas');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Modal State for New / Edit Contact
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContacto, setEditingContacto] = useState<Contacto | null>(null);

  // Detail / 360 Profile Drawer
  const [selectedContactDetailId, setSelectedContactDetailId] = useState<string | null>(null);
  const [activeDrawerTab, setActiveDrawerTab] = useState<'historial' | 'procesos' | 'comunicaciones' | 'finanzas' | 'campos'>('historial');

  // Form Fields State - Fundamental Data
  const [formNombre, setFormNombre] = useState('');
  const [formApellido, setFormApellido] = useState('');
  const [formTelefono, setFormTelefono] = useState('');
  const [formTelefonoSec, setFormTelefonoSec] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formDireccion, setFormDireccion] = useState('');
  const [formCiudad, setFormCiudad] = useState('CABA');
  const [formCuitCuil, setFormCuitCuil] = useState('');
  const [formCategoria, setFormCategoria] = useState<CategoriaRolContacto>('cliente');
  const [formTipoContacto, setFormTipoContacto] = useState<TipoContacto>('cliente_final');
  const [formEspecialidad, setFormEspecialidad] = useState('');
  const [formComision, setFormComision] = useState<number>(0);
  const [formEstudioEmpresa, setFormEstudioEmpresa] = useState('');
  const [formCondicionIva, setFormCondicionIva] = useState<CondicionIva>('consumidor_final');
  const [formTerminosPago, setFormTerminosPago] = useState('');
  const [formEtiquetas, setFormEtiquetas] = useState('');
  const [formNotas, setFormNotas] = useState('');

  // Referral Professional State
  const [isReferredByPro, setIsReferredByPro] = useState(false);
  const [referredProMode, setReferredProMode] = useState<'select' | 'new'>('select');
  const [selectedProId, setSelectedProId] = useState('');
  const [newProNombre, setNewProNombre] = useState('');
  const [newProEstudio, setNewProEstudio] = useState('');
  const [newProTelefono, setNewProTelefono] = useState('');
  const [newProEmail, setNewProEmail] = useState('');
  const [newProComision, setNewProComision] = useState<number>(10);

  // Custom Fields Form State
  const [formCustomFields, setFormCustomFields] = useState<CampoPersonalizado[]>([]);
  const [newFieldKey, setNewFieldKey] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');
  const [newFieldType, setNewFieldType] = useState<'texto' | 'numero' | 'fecha' | 'link'>('texto');

  // Quick Communication Log State (in Drawer)
  const [isLogComModalOpen, setIsLogComModalOpen] = useState(false);
  const [comTipo, setComTipo] = useState<TipoRegistroComunicacion>('whatsapp');
  const [comResumen, setComResumen] = useState('');
  const [comResultado, setComResultado] = useState<'exitoso' | 'pendiente_respuesta' | 'visita_agendada' | 'presupuesto_solicitado' | 'conformidad' | 'en_proceso'>('exitoso');
  const [comProximaAccion, setComProximaAccion] = useState('');

  // Quick custom field directly in drawer
  const [drawerNewFieldKey, setDrawerNewFieldKey] = useState('');
  const [drawerNewFieldValue, setDrawerNewFieldValue] = useState('');

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Helper to show temporary toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // List of existing professionals for dropdown
  const profesionalesDisponibles = useMemo(() => {
    return contactos.filter(
      (c) =>
        c.categoria_rol === 'profesional' ||
        c.tipo_contacto === 'arquitecto' ||
        c.tipo_contacto === 'decorador' ||
        c.tipo_contacto === 'interiorista'
    );
  }, [contactos]);

  // Open modal for new contact
  const handleOpenNewModal = (defaultCategory: CategoriaRolContacto = 'cliente') => {
    setEditingContacto(null);
    setFormNombre('');
    setFormApellido('');
    setFormTelefono('');
    setFormTelefonoSec('');
    setFormEmail('');
    setFormDireccion('');
    setFormCiudad('CABA');
    setFormCuitCuil('');
    setFormCategoria(defaultCategory);
    setFormTipoContacto(
      defaultCategory === 'profesional'
        ? 'arquitecto'
        : defaultCategory === 'proveedor'
        ? 'proveedor_telas'
        : defaultCategory === 'colaborador'
        ? 'instalador'
        : 'cliente_final'
    );
    setFormEspecialidad('');
    setFormComision(defaultCategory === 'profesional' ? 10 : 0);
    setFormEstudioEmpresa('');
    setFormCondicionIva(defaultCategory === 'cliente' ? 'consumidor_final' : 'responsable_inscripto');
    setFormTerminosPago('');
    setFormEtiquetas('');
    setFormNotas('');

    // Reset referral
    setIsReferredByPro(false);
    setReferredProMode('select');
    setSelectedProId(profesionalesDisponibles[0]?.id || '');
    setNewProNombre('');
    setNewProEstudio('');
    setNewProTelefono('');
    setNewProEmail('');
    setNewProComision(10);

    // Reset custom fields
    setFormCustomFields([]);
    setNewFieldKey('');
    setNewFieldValue('');

    setIsModalOpen(true);
  };

  // Open modal for editing existing contact
  const handleOpenEditModal = (c: Contacto) => {
    setEditingContacto(c);
    setFormNombre(c.nombre);
    setFormApellido(c.apellido || '');
    setFormTelefono(c.telefono || '');
    setFormTelefonoSec(c.telefono_secundario || '');
    setFormEmail(c.email || '');
    setFormDireccion(c.direccion || '');
    setFormCiudad(c.ciudad || 'CABA');
    setFormCuitCuil(c.cuit_cuil || '');
    setFormCategoria(c.categoria_rol || 'cliente');
    setFormTipoContacto(c.tipo_contacto);
    setFormEspecialidad(c.especialidad_o_rubro || '');
    setFormComision(c.comision_base_porcentaje || 0);
    setFormEstudioEmpresa(c.estudio_o_empresa || '');
    setFormCondicionIva(c.condicion_iva || 'consumidor_final');
    setFormTerminosPago(c.terminos_pago || '');
    setFormEtiquetas(c.etiquetas ? c.etiquetas.join(', ') : '');
    setFormNotas(c.notas || '');

    // Referral setup
    if (c.profesional_referido_id || c.profesional_referido_nombre) {
      setIsReferredByPro(true);
      setReferredProMode('select');
      setSelectedProId(c.profesional_referido_id || '');
    } else {
      setIsReferredByPro(false);
      setSelectedProId(profesionalesDisponibles[0]?.id || '');
    }

    // Custom fields
    setFormCustomFields(c.campos_personalizados ? [...c.campos_personalizados] : []);
    setNewFieldKey('');
    setNewFieldValue('');

    setIsModalOpen(true);
  };

  // Helper to add custom field in modal
  const handleAddCustomFieldInForm = () => {
    if (!newFieldKey.trim() || !newFieldValue.trim()) {
      alert('Por favor ingresa el nombre de la etiqueta y su valor.');
      return;
    }

    const newField: CampoPersonalizado = {
      id: `fld-${Date.now()}`,
      clave: newFieldKey.trim(),
      valor: newFieldValue.trim(),
      tipo: newFieldType,
    };

    setFormCustomFields([...formCustomFields, newField]);
    setNewFieldKey('');
    setNewFieldValue('');
  };

  // Helper to remove custom field in modal
  const handleRemoveCustomFieldInForm = (id: string) => {
    setFormCustomFields(formCustomFields.filter((f) => f.id !== id));
  };

  // Submit create or update
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNombre.trim()) {
      alert('El nombre es obligatorio');
      return;
    }

    const tagsArray = formEtiquetas
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    // Resolve referred professional info
    let resolvedProId: string | undefined = undefined;
    let resolvedProNombre: string | undefined = undefined;
    let resolvedProComision: number | undefined = undefined;

    if (isReferredByPro) {
      if (referredProMode === 'select' && selectedProId) {
        const foundPro = contactos.find((c) => c.id === selectedProId);
        if (foundPro) {
          resolvedProId = foundPro.id;
          resolvedProNombre = foundPro.nombre;
          resolvedProComision = foundPro.comision_base_porcentaje;
        }
      } else if (referredProMode === 'new' && newProNombre.trim()) {
        // Automatically create new professional in database
        const createdPro = werkosStore.addContacto({
          nombre: newProNombre.trim(),
          telefono: newProTelefono.trim() || '+54 9 11 0000-0000',
          email: newProEmail.trim() || `${newProNombre.toLowerCase().replace(/\s+/g, '.')}@estudio.com`,
          direccion: 'Estudio Profesional',
          ciudad: formCiudad.trim(),
          tipo_contacto: 'arquitecto',
          categoria_rol: 'profesional',
          estudio_o_empresa: newProEstudio.trim() || undefined,
          comision_base_porcentaje: Number(newProComision) || 10,
          condicion_iva: 'responsable_inscripto',
          notas: `Profesional creado al asociar cliente referido: ${formNombre} ${formApellido}`,
          activo: true,
        });

        resolvedProId = createdPro.id;
        resolvedProNombre = createdPro.nombre;
        resolvedProComision = createdPro.comision_base_porcentaje;
      }
    }

    const fullName = formApellido.trim() ? `${formNombre.trim()} ${formApellido.trim()}` : formNombre.trim();

    if (editingContacto) {
      // Update
      werkosStore.updateContacto(editingContacto.id, {
        nombre: formNombre.trim(),
        apellido: formApellido.trim() || undefined,
        telefono: formTelefono.trim(),
        telefono_secundario: formTelefonoSec.trim() || undefined,
        email: formEmail.trim(),
        direccion: formDireccion.trim(),
        ciudad: formCiudad.trim(),
        cuit_cuil: formCuitCuil.trim() || undefined,
        categoria_rol: formCategoria,
        tipo_contacto: formTipoContacto,
        especialidad_o_rubro: formEspecialidad.trim() || undefined,
        comision_base_porcentaje: Number(formComision) || 0,
        estudio_o_empresa: formEstudioEmpresa.trim() || undefined,
        condicion_iva: formCondicionIva,
        terminos_pago: formTerminosPago.trim() || undefined,
        profesional_referido_id: isReferredByPro ? resolvedProId : undefined,
        profesional_referido_nombre: isReferredByPro ? resolvedProNombre : undefined,
        profesional_comision_pct: isReferredByPro ? resolvedProComision : undefined,
        campos_personalizados: formCustomFields,
        etiquetas: tagsArray.length > 0 ? tagsArray : undefined,
        notas: formNotas.trim() || undefined,
      });
      showToast(`Contacto "${fullName}" actualizado con éxito.`);
    } else {
      // Create new
      werkosStore.addContacto({
        nombre: formNombre.trim(),
        apellido: formApellido.trim() || undefined,
        telefono: formTelefono.trim() || '+54 9 11 0000-0000',
        telefono_secundario: formTelefonoSec.trim() || undefined,
        email: formEmail.trim() || `${formNombre.toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
        direccion: formDireccion.trim() || 'Domicilio a coordinar',
        ciudad: formCiudad.trim(),
        cuit_cuil: formCuitCuil.trim() || undefined,
        categoria_rol: formCategoria,
        tipo_contacto: formTipoContacto,
        especialidad_o_rubro: formEspecialidad.trim() || undefined,
        comision_base_porcentaje: Number(formComision) || 0,
        estudio_o_empresa: formEstudioEmpresa.trim() || undefined,
        condicion_iva: formCondicionIva,
        terminos_pago: formTerminosPago.trim() || undefined,
        profesional_referido_id: isReferredByPro ? resolvedProId : undefined,
        profesional_referido_nombre: isReferredByPro ? resolvedProNombre : undefined,
        profesional_comision_pct: isReferredByPro ? resolvedProComision : undefined,
        campos_personalizados: formCustomFields,
        etiquetas: tagsArray.length > 0 ? tagsArray : undefined,
        notas: formNotas.trim() || undefined,
        activo: true,
      });
      showToast(`Contacto "${fullName}" agregado a la base de datos.`);
    }

    setIsModalOpen(false);
  };

  // Delete contact confirmation
  const handleDeleteContacto = (c: Contacto) => {
    if (confirm(`¿Estás seguro de eliminar a "${c.nombre} ${c.apellido || ''}" del directorio?`)) {
      werkosStore.deleteContacto(c.id);
      if (selectedContactDetailId === c.id) {
        setSelectedContactDetailId(null);
      }
      showToast(`Contacto eliminado.`);
    }
  };

  // Add communication in drawer
  const handleSaveCommunication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContactDetailId || !comResumen.trim()) {
      alert('Por favor escribe un resumen de la comunicación.');
      return;
    }

    werkosStore.addComunicacion(selectedContactDetailId, {
      tipo: comTipo,
      resumen: comResumen.trim(),
      resultado: comResultado,
      proxima_accion: comProximaAccion.trim() || undefined,
      operario_nombre: activeOperario.nombre,
    });

    setComResumen('');
    setComProximaAccion('');
    setIsLogComModalOpen(false);
    showToast('Comunicación registrada exitosamente en el historial del contacto.');
  };

  // Add quick custom field directly in drawer
  const handleAddDrawerCustomField = () => {
    if (!selectedContactDetailId || !drawerNewFieldKey.trim() || !drawerNewFieldValue.trim()) {
      alert('Ingresa el nombre del campo y su valor.');
      return;
    }

    werkosStore.addCampoPersonalizado(selectedContactDetailId, {
      clave: drawerNewFieldKey.trim(),
      valor: drawerNewFieldValue.trim(),
      tipo: 'texto',
    });

    setDrawerNewFieldKey('');
    setDrawerNewFieldValue('');
    showToast('Nuevo campo agregado a la ficha.');
  };

  // Filtered contacts list
  const filteredContactos = useMemo(() => {
    return contactos.filter((c) => {
      // 1. Search Query
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const name = `${c.nombre || ''} ${c.apellido || ''}`.toLowerCase();
        const phone = (c.telefono || '').toLowerCase();
        const email = (c.email || '').toLowerCase();
        const dir = (c.direccion || '').toLowerCase();
        const cuit = (c.cuit_cuil || '').toLowerCase();
        const emp = (c.estudio_o_empresa || '').toLowerCase();
        const rubro = (c.especialidad_o_rubro || '').toLowerCase();
        const pro = (c.profesional_referido_nombre || '').toLowerCase();
        const tags = (c.etiquetas || []).join(' ').toLowerCase();

        if (
          !name.includes(query) &&
          !phone.includes(query) &&
          !email.includes(query) &&
          !dir.includes(query) &&
          !cuit.includes(query) &&
          !emp.includes(query) &&
          !rubro.includes(query) &&
          !pro.includes(query) &&
          !tags.includes(query)
        ) {
          return false;
        }
      }

      // 2. Category Filter
      if (selectedCategoria !== 'todas') {
        const cat = c.categoria_rol || 'cliente';
        if (cat !== selectedCategoria) return false;
      }

      // 3. Subtype Filter
      if (selectedSubTipo !== 'todos') {
        if (c.tipo_contacto !== selectedSubTipo) return false;
      }

      // 4. Condicion IVA Filter
      if (selectedCondicionIva !== 'todas') {
        if (c.condicion_iva !== selectedCondicionIva) return false;
      }

      return true;
    });
  }, [contactos, searchTerm, selectedCategoria, selectedSubTipo, selectedCondicionIva]);

  // Overall Directory Metrics
  const metrics = useMemo(() => {
    const total = contactos.length;
    const clientesCount = contactos.filter((c) => (c.categoria_rol || 'cliente') === 'cliente').length;
    const profesionalesCount = contactos.filter((c) => c.categoria_rol === 'profesional').length;
    const proveedoresCount = contactos.filter((c) => c.categoria_rol === 'proveedor').length;
    const colaboradoresCount = contactos.filter((c) => c.categoria_rol === 'colaborador').length;
    const referidosCount = contactos.filter((c) => !!c.profesional_referido_id || !!c.profesional_referido_nombre).length;

    return {
      total,
      clientesCount,
      profesionalesCount,
      proveedoresCount,
      colaboradoresCount,
      referidosCount,
    };
  }, [contactos]);

  // Selected contact for 360 detail
  const selectedContact = useMemo(() => {
    if (!selectedContactDetailId) return null;
    return contactos.find((c) => c.id === selectedContactDetailId) || null;
  }, [selectedContactDetailId, contactos]);

  // Associated orders of the selected contact
  const selectedContactOrders = useMemo(() => {
    if (!selectedContactDetailId) return [];
    return pedidos.filter(
      (p) => p.cliente_id === selectedContactDetailId || p.profesional_id === selectedContactDetailId
    );
  }, [selectedContactDetailId, pedidos]);

  // Associated cash transactions
  const selectedContactTransactions = useMemo(() => {
    if (!selectedContactDetailId) return [];
    const orderIds = new Set(selectedContactOrders.map((o) => o.id));
    return transacciones.filter((t) => t.pedido_id && orderIds.has(t.pedido_id));
  }, [selectedContactDetailId, selectedContactOrders, transacciones]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Nombre',
      'Apellido',
      'Categoría',
      'Tipo de Contacto',
      'Teléfono',
      'Teléfono Secundario',
      'Email',
      'Dirección',
      'Ciudad/Localidad',
      'CUIT/CUIL',
      'Profesional Referido',
      'Comisión (%)',
      'Estudio/Empresa',
      'Condición IVA',
      'Campos Personalizados',
      'Notas',
    ];

    const rows = filteredContactos.map((c) => [
      c.id,
      `"${c.nombre.replace(/"/g, '""')}"`,
      `"${(c.apellido || '').replace(/"/g, '""')}"`,
      c.categoria_rol || 'cliente',
      c.tipo_contacto,
      `"${c.telefono || ''}"`,
      `"${c.telefono_secundario || ''}"`,
      `"${c.email || ''}"`,
      `"${(c.direccion || '').replace(/"/g, '""')}"`,
      `"${(c.ciudad || '').replace(/"/g, '""')}"`,
      `"${c.cuit_cuil || ''}"`,
      `"${(c.profesional_referido_nombre || '').replace(/"/g, '""')}"`,
      c.comision_base_porcentaje || 0,
      `"${(c.estudio_o_empresa || '').replace(/"/g, '""')}"`,
      c.condicion_iva || 'consumidor_final',
      `"${(c.campos_personalizados || []).map((f) => `${f.clave}:${f.valor}`).join('; ')}"`,
      `"${(c.notas || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Contactos_WerkOS_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Archivo CSV exportado exitosamente.');
  };

  // Helper for Category Badge Styling
  const getCategoryBadge = (categoria: CategoriaRolContacto | undefined, tipo: TipoContacto) => {
    switch (categoria) {
      case 'profesional':
        return {
          label: 'Profesional / Aliado',
          subLabel: tipo.toUpperCase(),
          bg: 'bg-purple-50 text-purple-700 border-purple-200',
          icon: Briefcase,
          accent: 'bg-purple-600',
        };
      case 'proveedor':
        return {
          label: 'Proveedor',
          subLabel: tipo.replace('proveedor_', '').toUpperCase(),
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          icon: Truck,
          accent: 'bg-amber-600',
        };
      case 'colaborador':
        return {
          label: 'Colaborador / Taller',
          subLabel: tipo.replace('_', ' ').toUpperCase(),
          bg: 'bg-teal-50 text-teal-700 border-teal-200',
          icon: Scissors,
          accent: 'bg-teal-600',
        };
      case 'cliente':
      default:
        return {
          label: 'Cliente',
          subLabel: tipo === 'empresa_constructora' ? 'CONSTRUCTORA' : tipo === 'cliente_empresa' ? 'EMPRESA' : 'PARTICULAR',
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          icon: Building2,
          accent: 'bg-blue-600',
        };
    }
  };

  // Helper for Communication Icon & Labels
  const getComInfo = (tipo: TipoRegistroComunicacion) => {
    switch (tipo) {
      case 'whatsapp':
        return { label: 'WhatsApp', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', icon: MessageSquare };
      case 'llamada':
        return { label: 'Llamada Telefónica', color: 'text-blue-700 bg-blue-50 border-blue-200', icon: Phone };
      case 'email':
        return { label: 'Correo Electrónico', color: 'text-indigo-700 bg-indigo-50 border-indigo-200', icon: Mail };
      case 'visita_obra':
        return { label: 'Visita / Medición en Obra', color: 'text-amber-700 bg-amber-50 border-amber-200', icon: Compass };
      case 'reunion_showroom':
        return { label: 'Reunión en Showroom', color: 'text-purple-700 bg-purple-50 border-purple-200', icon: Building2 };
      case 'envio_presupuesto':
        return { label: 'Envío de Presupuesto', color: 'text-cyan-700 bg-cyan-50 border-cyan-200', icon: FileText };
      case 'reclamo_garantia':
        return { label: 'Servicio / Garantía', color: 'text-rose-700 bg-rose-50 border-rose-200', icon: ShieldCheck };
      case 'nota_interna':
      default:
        return { label: 'Nota Interna CRM', color: 'text-slate-700 bg-slate-50 border-slate-200', icon: Edit2 };
    }
  };

  return (
    <div className="space-y-4">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-xl text-xs font-semibold flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP HEADER & METRIC SUMMARY */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 text-white shadow-xs">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Base de Datos & Directorio de Contactos
                </h2>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800">
                  CRM 360° Multirrol
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Fichas completas con datos fundamentales, clientes recomendados por profesionales, campos dinámicos y seguimiento histórico.
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
              title="Exportar base de datos a archivo CSV"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Exportar CSV</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenNewModal('cliente')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Contacto</span>
            </button>
          </div>
        </div>

        {/* 2. AUTO-CAPTURE STATUS ALERT BANNER */}
        <div className="mt-4 p-3 bg-indigo-50/70 rounded-lg border border-indigo-100 flex items-center justify-between gap-3 text-xs text-indigo-900">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              <strong>Auto-Captura Activa:</strong> Cada nuevo cliente o arquitecto ingresado al <em>Cotizador Técnico</em> o medido con el <em>Distanciómetro Láser</em> se registra automáticamente en esta base de datos.
            </span>
          </div>
          <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-200/80 text-indigo-800">
            Sincronización en Tiempo Real
          </span>
        </div>

        {/* 3. METRIC CARDS STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4 pt-4 border-t border-slate-100">
          {/* Total */}
          <div
            onClick={() => {
              setSelectedCategoria('todas');
              setSelectedSubTipo('todos');
            }}
            className={`p-3 rounded-lg border transition-all cursor-pointer ${
              selectedCategoria === 'todas'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-slate-50 text-slate-800 border-slate-200/80 hover:bg-slate-100'
            }`}
          >
            <span
              className={`text-[11px] font-medium uppercase tracking-wider block ${
                selectedCategoria === 'todas' ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              Total Contactos
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-bold">{metrics.total}</span>
              <span className={`text-[11px] ${selectedCategoria === 'todas' ? 'text-slate-400' : 'text-slate-400'}`}>
                registrados
              </span>
            </div>
          </div>

          {/* Clientes */}
          <div
            onClick={() => {
              setSelectedCategoria('cliente');
              setSelectedSubTipo('todos');
            }}
            className={`p-3 rounded-lg border transition-all cursor-pointer ${
              selectedCategoria === 'cliente'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-blue-50/50 text-blue-900 border-blue-100 hover:bg-blue-50'
            }`}
          >
            <span
              className={`text-[11px] font-medium uppercase tracking-wider block ${
                selectedCategoria === 'cliente' ? 'text-blue-100' : 'text-blue-600'
              }`}
            >
              👥 Clientes
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-bold">{metrics.clientesCount}</span>
              <span className={`text-[11px] ${selectedCategoria === 'cliente' ? 'text-blue-200' : 'text-slate-400'}`}>
                ({metrics.referidosCount} referidos)
              </span>
            </div>
          </div>

          {/* Profesionales */}
          <div
            onClick={() => {
              setSelectedCategoria('profesional');
              setSelectedSubTipo('todos');
            }}
            className={`p-3 rounded-lg border transition-all cursor-pointer ${
              selectedCategoria === 'profesional'
                ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                : 'bg-purple-50/50 text-purple-900 border-purple-100 hover:bg-purple-50'
            }`}
          >
            <span
              className={`text-[11px] font-medium uppercase tracking-wider block ${
                selectedCategoria === 'profesional' ? 'text-purple-100' : 'text-purple-600'
              }`}
            >
              📐 Profesionales
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-bold">{metrics.profesionalesCount}</span>
              <span className={`text-[11px] ${selectedCategoria === 'profesional' ? 'text-purple-200' : 'text-slate-400'}`}>
                arquitectos/decos
              </span>
            </div>
          </div>

          {/* Proveedores */}
          <div
            onClick={() => {
              setSelectedCategoria('proveedor');
              setSelectedSubTipo('todos');
            }}
            className={`p-3 rounded-lg border transition-all cursor-pointer ${
              selectedCategoria === 'proveedor'
                ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                : 'bg-amber-50/50 text-amber-900 border-amber-100 hover:bg-amber-50'
            }`}
          >
            <span
              className={`text-[11px] font-medium uppercase tracking-wider block ${
                selectedCategoria === 'proveedor' ? 'text-amber-100' : 'text-amber-600'
              }`}
            >
              🏭 Proveedores
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-bold">{metrics.proveedoresCount}</span>
              <span className={`text-[11px] ${selectedCategoria === 'proveedor' ? 'text-amber-200' : 'text-slate-400'}`}>
                telas/motores
              </span>
            </div>
          </div>

          {/* Colaboradores */}
          <div
            onClick={() => {
              setSelectedCategoria('colaborador');
              setSelectedSubTipo('todos');
            }}
            className={`p-3 rounded-lg border transition-all cursor-pointer ${
              selectedCategoria === 'colaborador'
                ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                : 'bg-teal-50/50 text-teal-900 border-teal-100 hover:bg-teal-50'
            }`}
          >
            <span
              className={`text-[11px] font-medium uppercase tracking-wider block ${
                selectedCategoria === 'colaborador' ? 'text-teal-100' : 'text-teal-600'
              }`}
            >
              🛠️ Colaboradores
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-bold">{metrics.colaboradoresCount}</span>
              <span className={`text-[11px] ${selectedCategoria === 'colaborador' ? 'text-teal-200' : 'text-slate-400'}`}>
                taller/colocación
              </span>
            </div>
          </div>
        </div>

        {/* 4. FILTERS & SEARCH ROW */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre, apellido, teléfono, email, dirección, localidad, CUIT o profesional..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            {/* Sub-type filter */}
            <select
              value={selectedSubTipo}
              onChange={(e) => setSelectedSubTipo(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-xs rounded-lg px-2.5 py-1.5 focus:border-indigo-500 focus:outline-hidden shrink-0"
            >
              <option value="todos">Todos los Subtipos</option>
              <optgroup label="Clientes">
                <option value="cliente_final">Cliente Particular</option>
                <option value="cliente_empresa">Cliente Empresa</option>
                <option value="empresa_constructora">Empresa Constructora</option>
              </optgroup>
              <optgroup label="Profesionales">
                <option value="arquitecto">Arquitecto (10% com.)</option>
                <option value="decorador">Decorador (8% com.)</option>
                <option value="interiorista">Interiorista</option>
              </optgroup>
              <optgroup label="Proveedores">
                <option value="proveedor_telas">Proveedor Telas</option>
                <option value="proveedor_motores">Proveedor Motores Somfy</option>
                <option value="proveedor_mecanismos">Proveedor Perfiles/Tubos</option>
                <option value="proveedor_taller">Taller Tercerizado</option>
              </optgroup>
              <optgroup label="Colaboradores">
                <option value="instalador">Instalador Oficial</option>
                <option value="costurera_taller">Costurera de Taller</option>
                <option value="colaborador_externo">Técnico Externo Domótica</option>
              </optgroup>
            </select>

            {/* Condición IVA */}
            <select
              value={selectedCondicionIva}
              onChange={(e) => setSelectedCondicionIva(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-xs rounded-lg px-2.5 py-1.5 focus:border-indigo-500 focus:outline-hidden shrink-0"
            >
              <option value="todas">Condición IVA: Todas</option>
              <option value="consumidor_final">Consumidor Final</option>
              <option value="responsable_inscripto">Responsable Inscripto</option>
              <option value="monotributo">Monotributo</option>
              <option value="exento">Exento</option>
            </select>

            {/* View Switcher */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-medium shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Fichas
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tabla
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5. CONTACTS LIST / CARDS VIEW */}
      {filteredContactos.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No se encontraron contactos</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            No hay registros que coincidan con los filtros aplicados. Podés cargar un nuevo contacto o restablecer los filtros de búsqueda.
          </p>
          <button
            type="button"
            onClick={() => handleOpenNewModal('cliente')}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Contacto Ahora</span>
          </button>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredContactos.map((contacto) => {
            const badge = getCategoryBadge(contacto.categoria_rol, contacto.tipo_contacto);
            const Icon = badge.icon;
            const relatedOrders = pedidos.filter(
              (p) => p.cliente_id === contacto.id || p.profesional_id === contacto.id
            );
            const fullDisplayName = contacto.apellido
              ? `${contacto.nombre} ${contacto.apellido}`
              : contacto.nombre;

            return (
              <div
                key={contacto.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar: Category badge and Actions */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md border ${badge.bg}`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{badge.label}</span>
                    </span>

                    <div className="flex items-center gap-1">
                      {contacto.comision_base_porcentaje > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
                          {contacto.comision_base_porcentaje}% com.
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(contacto)}
                        className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                        title="Editar Contacto"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteContacto(contacto)}
                        className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Eliminar Contacto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Name & Studio */}
                  <h3
                    onClick={() => setSelectedContactDetailId(contacto.id)}
                    className="text-sm font-bold text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer truncate"
                    title={fullDisplayName}
                  >
                    {fullDisplayName}
                  </h3>
                  {contacto.estudio_o_empresa && (
                    <p className="text-xs font-semibold text-indigo-700 truncate mt-0.5">
                      {contacto.estudio_o_empresa}
                    </p>
                  )}
                  {contacto.especialidad_o_rubro && (
                    <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                      {contacto.especialidad_o_rubro}
                    </p>
                  )}

                  {/* Referring Professional Highlight (if referred) */}
                  {contacto.profesional_referido_nombre && (
                    <div className="mt-2 px-2 py-1 bg-purple-50 rounded-md border border-purple-100 flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1 text-purple-900 font-medium truncate">
                        <Briefcase className="w-3 h-3 text-purple-600 shrink-0" />
                        <span className="truncate">Ref: {contacto.profesional_referido_nombre}</span>
                      </div>
                      {contacto.profesional_comision_pct !== undefined && contacto.profesional_comision_pct > 0 && (
                        <span className="text-[10px] font-bold text-purple-700 shrink-0">
                          {contacto.profesional_comision_pct}% com.
                        </span>
                      )}
                    </div>
                  )}

                  {/* Fundamental Data Strip */}
                  <div className="space-y-1.5 mt-3 pt-2.5 border-t border-slate-100 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5 truncate">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{contacto.telefono || 'Sin teléfono'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{contacto.email || 'Sin correo electrónico'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {contacto.direccion || 'Sin dirección'}
                        {contacto.ciudad ? ` (${contacto.ciudad})` : ''}
                      </span>
                    </div>
                  </div>

                  {/* Custom Fields Preview */}
                  {contacto.campos_personalizados && contacto.campos_personalizados.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1">
                      {contacto.campos_personalizados.slice(0, 2).map((field) => (
                        <div key={field.id} className="text-[11px] flex items-center justify-between gap-1 text-slate-500 bg-slate-50 px-2 py-0.5 rounded">
                          <span className="font-medium text-slate-700 truncate">{field.clave}:</span>
                          <span className="truncate font-semibold text-slate-800">{field.valor}</span>
                        </div>
                      ))}
                      {contacto.campos_personalizados.length > 2 && (
                        <span className="text-[10px] text-indigo-600 font-semibold block">
                          +{contacto.campos_personalizados.length - 2} campos más...
                        </span>
                      )}
                    </div>
                  )}

                  {/* Tags */}
                  {contacto.etiquetas && contacto.etiquetas.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2.5">
                      {contacto.etiquetas.slice(0, 3).map((tag, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center px-1.5 py-0.2 rounded-sm text-[10px] bg-slate-100 text-slate-600 font-medium"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom Actions & Order Count */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>{relatedOrders.length} obras/pedidos</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* WhatsApp */}
                    {contacto.telefono && (
                      <a
                        href={`https://wa.me/${contacto.telefono.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-md transition-colors cursor-pointer"
                        title="Enviar WhatsApp"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {/* View 360 */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedContactDetailId(contacto.id);
                        setActiveDrawerTab('historial');
                      }}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Ficha 360°</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Contacto / Razón Social</th>
                  <th className="py-3 px-4">Categoría & Rol</th>
                  <th className="py-3 px-4">Profesional Referido</th>
                  <th className="py-3 px-4">Teléfono & WhatsApp</th>
                  <th className="py-3 px-4">Dirección & Localidad</th>
                  <th className="py-3 px-4">CUIT / IVA</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredContactos.map((contacto) => {
                  const badge = getCategoryBadge(contacto.categoria_rol, contacto.tipo_contacto);
                  const fullDisplayName = contacto.apellido
                    ? `${contacto.nombre} ${contacto.apellido}`
                    : contacto.nombre;

                  return (
                    <tr key={contacto.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div
                          onClick={() => {
                            setSelectedContactDetailId(contacto.id);
                            setActiveDrawerTab('historial');
                          }}
                          className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer"
                        >
                          {fullDisplayName}
                        </div>
                        {contacto.estudio_o_empresa && (
                          <span className="text-[11px] text-indigo-700 font-semibold block">
                            {contacto.estudio_o_empresa}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.bg}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {contacto.profesional_referido_nombre ? (
                          <div className="flex items-center gap-1 text-purple-900 font-semibold text-[11px]">
                            <Briefcase className="w-3 h-3 text-purple-600 shrink-0" />
                            <span>{contacto.profesional_referido_nombre}</span>
                            {contacto.profesional_comision_pct ? (
                              <span className="text-[10px] text-purple-600">({contacto.profesional_comision_pct}%)</span>
                            ) : null}
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">
                        {contacto.telefono || '-'}
                        {contacto.email && <span className="text-[10px] text-slate-400 block font-sans">{contacto.email}</span>}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        <div>{contacto.direccion}</div>
                        <span className="text-[10px] text-slate-400 block">{contacto.ciudad || 'CABA'}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono text-slate-800 text-[11px] block">
                          {contacto.cuit_cuil || '-'}
                        </span>
                        <span className="text-[10px] text-slate-400 uppercase">
                          {contacto.condicion_iva?.replace('_', ' ') || 'Cons. Final'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedContactDetailId(contacto.id);
                              setActiveDrawerTab('historial');
                            }}
                            className="p-1 rounded text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                            title="Ver Ficha 360°"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(contacto)}
                            className="p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteContacto(contacto)}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. CREATE / EDIT CONTACT MODAL (WITH FUNDAMENTAL FIELDS, REFERRAL PRO & DYNAMIC FIELDS) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-indigo-600 text-white">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingContacto ? 'Editar Ficha de Contacto' : 'Nueva Ficha de Contacto'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Completá los datos fundamentales, profesional referente y campos personalizados.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-5 mt-4">
              {/* Category selector strip */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Categoría Principal del Contacto *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormCategoria('cliente');
                      setFormTipoContacto('cliente_final');
                      setFormComision(0);
                    }}
                    className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      formCategoria === 'cliente'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Cliente</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormCategoria('profesional');
                      setFormTipoContacto('arquitecto');
                      setFormComision(10);
                      setIsReferredByPro(false);
                    }}
                    className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      formCategoria === 'profesional'
                        ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Profesional</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormCategoria('proveedor');
                      setFormTipoContacto('proveedor_telas');
                      setFormComision(0);
                      setIsReferredByPro(false);
                    }}
                    className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      formCategoria === 'proveedor'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Proveedor</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormCategoria('colaborador');
                      setFormTipoContacto('instalador');
                      setFormComision(0);
                      setIsReferredByPro(false);
                    }}
                    className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      formCategoria === 'colaborador'
                        ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Scissors className="w-3.5 h-3.5" />
                    <span>Colaborador</span>
                  </button>
                </div>
              </div>

              {/* Subtype & Commissions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rol / Subtipo Específico *
                  </label>
                  <select
                    value={formTipoContacto}
                    onChange={(e) => setFormTipoContacto(e.target.value as TipoContacto)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-hidden"
                  >
                    {formCategoria === 'cliente' && (
                      <>
                        <option value="cliente_final">Cliente Particular (Vivienda/Unifamiliar)</option>
                        <option value="cliente_empresa">Cliente Empresa / Local Comercial</option>
                        <option value="empresa_constructora">Empresa Constructora / Desarrolladora</option>
                      </>
                    )}
                    {formCategoria === 'profesional' && (
                      <>
                        <option value="arquitecto">Arquitecto / Estudio de Arquitectura</option>
                        <option value="decorador">Decorador de Interiores</option>
                        <option value="interiorista">Interiorista / Proyectista</option>
                      </>
                    )}
                    {formCategoria === 'proveedor' && (
                      <>
                        <option value="proveedor_telas">Proveedor Telas (Sunscreen / Blackout / Linos)</option>
                        <option value="proveedor_motores">Proveedor Motores Somfy & Domótica</option>
                        <option value="proveedor_mecanismos">Proveedor Tubos de Aluminio / Herrajes</option>
                        <option value="proveedor_taller">Taller Externo de Confección</option>
                        <option value="proveedor_general">Proveedor General de Insumos</option>
                      </>
                    )}
                    {formCategoria === 'colaborador' && (
                      <>
                        <option value="instalador">Instalador Oficial de Campo</option>
                        <option value="costurera_taller">Costurera / Confeccionista de Taller</option>
                        <option value="colaborador_externo">Técnico Externo Domótica & Wi-Fi</option>
                      </>
                    )}
                  </select>
                </div>

                {formCategoria === 'profesional' ? (
                  <div>
                    <label className="block text-xs font-semibold text-purple-800 mb-1">
                      Comisión Base Pactada (%)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="30"
                        step="0.5"
                        value={formComision}
                        onChange={(e) => setFormComision(parseFloat(e.target.value) || 0)}
                        className="w-full bg-purple-50/60 border border-purple-200 rounded-lg p-2 text-xs font-bold text-purple-900 focus:bg-white focus:border-purple-500 focus:outline-hidden"
                      />
                      <Percent className="w-3.5 h-3.5 text-purple-500 absolute right-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Estudio, Empresa o Nombre Comercial
                    </label>
                    <input
                      type="text"
                      value={formEstudioEmpresa}
                      onChange={(e) => setFormEstudioEmpresa(e.target.value)}
                      placeholder="Ej: Residencial Las Palmeras / Tech Consult"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-hidden"
                    />
                  </div>
                )}
              </div>

              {/* SECCIÓN 1: DATOS FUNDAMENTALES (Nombre, Apellido, Teléfono, Dirección, Localidad, CUIT, Email) */}
              <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-indigo-600" />
                  <span>Datos Fundamentales de la Ficha</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      required
                      value={formNombre}
                      onChange={(e) => setFormNombre(e.target.value)}
                      placeholder="Ej: Juan Martín o Arq. Sofía"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-semibold focus:border-indigo-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Apellido
                    </label>
                    <input
                      type="text"
                      value={formApellido}
                      onChange={(e) => setFormApellido(e.target.value)}
                      placeholder="Ej: Lanusse / Benítez"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-semibold focus:border-indigo-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Teléfono Principal / WhatsApp *
                    </label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={formTelefono}
                        onChange={(e) => setFormTelefono(e.target.value)}
                        placeholder="+54 9 11 8899-7711"
                        className="w-full pl-8 bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-mono font-semibold focus:border-indigo-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email de Contacto
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="cliente@ejemplo.com"
                        className="w-full pl-8 bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Dirección (Calle, N° y Piso/Dpto) *
                    </label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={formDireccion}
                        onChange={(e) => setFormDireccion(e.target.value)}
                        placeholder="Av. del Libertador 3200, Piso 5 B"
                        className="w-full pl-8 bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Localidad / Ciudad / Zona *
                    </label>
                    <input
                      type="text"
                      value={formCiudad}
                      onChange={(e) => setFormCiudad(e.target.value)}
                      placeholder="Ej: Olivos, Vicente López o Palermo, CABA"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-semibold focus:border-indigo-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      CUIT / CUIL / DNI
                    </label>
                    <input
                      type="text"
                      value={formCuitCuil}
                      onChange={(e) => setFormCuitCuil(e.target.value)}
                      placeholder="20-25443322-1"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-mono focus:border-indigo-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Condición Impositiva IVA
                    </label>
                    <select
                      value={formCondicionIva}
                      onChange={(e) => setFormCondicionIva(e.target.value as CondicionIva)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                    >
                      <option value="consumidor_final">Consumidor Final</option>
                      <option value="responsable_inscripto">Responsable Inscripto (Factura A)</option>
                      <option value="monotributo">Monotributo</option>
                      <option value="exento">Exento</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECCIÓN 2: PROFESIONAL REFERIDO (Si es un cliente recomendado por un profesional) */}
              {formCategoria === 'cliente' && (
                <div className="bg-purple-50/60 p-4 rounded-xl border border-purple-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-purple-700" />
                      <span className="text-xs font-bold text-purple-950">
                        ¿Es un Cliente Recomendado por un Profesional?
                      </span>
                    </div>

                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isReferredByPro}
                        onChange={(e) => setIsReferredByPro(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>

                  {isReferredByPro && (
                    <div className="space-y-3 pt-2 border-t border-purple-100">
                      {/* Mode Switcher: Elegir existente vs Crear nuevo */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReferredProMode('select')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            referredProMode === 'select'
                              ? 'bg-purple-700 text-white shadow-xs'
                              : 'bg-white text-purple-800 border border-purple-200 hover:bg-purple-50'
                          }`}
                        >
                          Elegir Profesional Existente
                        </button>
                        <button
                          type="button"
                          onClick={() => setReferredProMode('new')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            referredProMode === 'new'
                              ? 'bg-purple-700 text-white shadow-xs'
                              : 'bg-white text-purple-800 border border-purple-200 hover:bg-purple-50'
                          }`}
                        >
                          + Crear Nuevo Profesional
                        </button>
                      </div>

                      {referredProMode === 'select' ? (
                        <div>
                          <label className="block text-xs font-semibold text-purple-900 mb-1">
                            Seleccionar Arquitecto / Decorador Referente
                          </label>
                          <select
                            value={selectedProId}
                            onChange={(e) => setSelectedProId(e.target.value)}
                            className="w-full bg-white border border-purple-300 rounded-lg p-2 text-xs font-semibold text-purple-950 focus:border-purple-600 focus:outline-hidden"
                          >
                            {profesionalesDisponibles.length === 0 ? (
                              <option value="">No hay profesionales cargados</option>
                            ) : (
                              profesionalesDisponibles.map((pro) => (
                                <option key={pro.id} value={pro.id}>
                                  {pro.nombre} {pro.apellido || ''} ({pro.estudio_o_empresa || pro.tipo_contacto}) — Comisión: {pro.comision_base_porcentaje}%
                                </option>
                              ))
                            )}
                          </select>
                        </div>
                      ) : (
                        /* Create new Pro inline */
                        <div className="bg-white p-3 rounded-lg border border-purple-200 space-y-2.5">
                          <span className="text-[11px] font-bold text-purple-900 uppercase block">
                            Alta Rápida del Profesional Recomendante
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                                Nombre y Apellido del Profesional *
                              </label>
                              <input
                                type="text"
                                value={newProNombre}
                                onChange={(e) => setNewProNombre(e.target.value)}
                                placeholder="Ej: Arq. Mariano Costa"
                                className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-900 font-semibold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                                Estudio / Empresa
                              </label>
                              <input
                                type="text"
                                value={newProEstudio}
                                onChange={(e) => setNewProEstudio(e.target.value)}
                                placeholder="Ej: Costa Studio Design"
                                className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-900"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                                Teléfono / WhatsApp
                              </label>
                              <input
                                type="text"
                                value={newProTelefono}
                                onChange={(e) => setNewProTelefono(e.target.value)}
                                placeholder="+54 9 11 3322-1100"
                                className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-900 font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                                Email
                              </label>
                              <input
                                type="email"
                                value={newProEmail}
                                onChange={(e) => setNewProEmail(e.target.value)}
                                placeholder="estudio@costa.com"
                                className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-900"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-purple-900 mb-0.5">
                                Comisión Pactada (%)
                              </label>
                              <input
                                type="number"
                                min="0"
                                max="30"
                                step="0.5"
                                value={newProComision}
                                onChange={(e) => setNewProComision(parseFloat(e.target.value) || 10)}
                                className="w-full bg-purple-50 border border-purple-300 rounded p-1.5 text-xs font-bold text-purple-900"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* SECCIÓN 3: CAMPOS PERSONALIZADOS / DINÁMICOS */}
              <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Campos Personalizados / Dinámicos
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    ({formCustomFields.length} campos agregados)
                  </span>
                </div>

                {/* Form to add a new custom field */}
                <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="sm:col-span-4">
                      <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                        Nombre del Campo / Etiqueta
                      </label>
                      <input
                        type="text"
                        value={newFieldKey}
                        onChange={(e) => setNewFieldKey(e.target.value)}
                        placeholder="Ej: Horario de Visita / Instagram / Aberturas"
                        className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-900 focus:bg-white"
                      />
                    </div>

                    <div className="sm:col-span-5">
                      <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                        Valor del Campo
                      </label>
                      <input
                        type="text"
                        value={newFieldValue}
                        onChange={(e) => setNewFieldValue(e.target.value)}
                        placeholder="Ej: Lunes a Jueves 15hs / @casa.nordelta"
                        className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-900 focus:bg-white"
                      />
                    </div>

                    <div className="sm:col-span-3 flex items-end">
                      <button
                        type="button"
                        onClick={handleAddCustomFieldInForm}
                        className="w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Agregar</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* List of custom fields */}
                {formCustomFields.length > 0 && (
                  <div className="space-y-1.5">
                    {formCustomFields.map((field) => (
                      <div
                        key={field.id}
                        className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-200 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800">{field.clave}:</span>
                          <span className="text-slate-600">{field.valor}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomFieldInForm(field.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                          title="Quitar campo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tags & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Etiquetas CRM (separadas por coma)
                  </label>
                  <input
                    type="text"
                    value={formEtiquetas}
                    onChange={(e) => setFormEtiquetas(e.target.value)}
                    placeholder="Ej: Somfy RTS, VIP, Telas Lino, Living Doble Altura"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Términos Comerciales o de Pago
                  </label>
                  <input
                    type="text"
                    value={formTerminosPago}
                    onChange={(e) => setFormTerminosPago(e.target.value)}
                    placeholder="Ej: 50% Seña / 50% Colocación"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Observaciones Técnicas o Comerciales
                </label>
                <textarea
                  rows={2}
                  value={formNotas}
                  onChange={(e) => setFormNotas(e.target.value)}
                  placeholder="Detalles sobre preferencias, horarios de visita o términos acordados..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                >
                  {editingContacto ? 'Guardar Cambios' : 'Crear Contacto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. CUSTOMER / CONTACT 360° DRAWER CON PESTAÑAS (HISTORIAL, PROCESOS, COMUNICACIONES, FINANZAS, CAMPOS) */}
      {selectedContact && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-2xl min-h-screen shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-5">
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-xs">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {selectedContact.nombre} {selectedContact.apellido || ''}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedContact.estudio_o_empresa || selectedContact.especialidad_o_rubro || 'Ficha WerkOS'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedContactDetailId(null)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Category & Referral Highlights */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                    Categoría & Tipo
                  </span>
                  <span className="text-xs font-bold text-slate-900">
                    {selectedContact.categoria_rol?.toUpperCase()} — {selectedContact.tipo_contacto.replace(/_/g, ' ').toUpperCase()}
                  </span>
                </div>

                {selectedContact.profesional_referido_nombre && (
                  <div className="px-2.5 py-1 bg-purple-100 text-purple-900 rounded-lg text-xs font-bold border border-purple-200 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-purple-700" />
                    <span>Recomendado por: {selectedContact.profesional_referido_nombre}</span>
                    {selectedContact.profesional_comision_pct !== undefined && (
                      <span className="text-purple-700">({selectedContact.profesional_comision_pct}%)</span>
                    )}
                  </div>
                )}

                {selectedContact.comision_base_porcentaje > 0 && (
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-purple-600 tracking-wider block">
                      Comisión Acordada
                    </span>
                    <span className="text-sm font-bold text-purple-800">
                      {selectedContact.comision_base_porcentaje}%
                    </span>
                  </div>
                )}
              </div>

              {/* Navigation Tabs in Drawer */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActiveDrawerTab('historial')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    activeDrawerTab === 'historial'
                      ? 'bg-white text-indigo-700 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Obras & Compras ({selectedContactOrders.length})
                </button>

                <button
                  type="button"
                  onClick={() => setActiveDrawerTab('procesos')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    activeDrawerTab === 'procesos'
                      ? 'bg-white text-indigo-700 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Procesos & Pipeline
                </button>

                <button
                  type="button"
                  onClick={() => setActiveDrawerTab('comunicaciones')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    activeDrawerTab === 'comunicaciones'
                      ? 'bg-white text-indigo-700 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Comunicaciones ({(selectedContact.comunicaciones || []).length})
                </button>

                <button
                  type="button"
                  onClick={() => setActiveDrawerTab('finanzas')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    activeDrawerTab === 'finanzas'
                      ? 'bg-white text-indigo-700 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Finanzas & Pagos
                </button>

                <button
                  type="button"
                  onClick={() => setActiveDrawerTab('campos')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    activeDrawerTab === 'campos'
                      ? 'bg-white text-indigo-700 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Campos Personalizados ({(selectedContact.campos_personalizados || []).length})
                </button>
              </div>

              {/* TAB 1: HISTORIAL DE OBRAS & COMPRAS */}
              {activeDrawerTab === 'historial' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Historial de Obras & Cotizaciones
                    </h4>
                    {onSelectContactoForQuote && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedContactDetailId(null);
                          onSelectContactoForQuote(selectedContact.id);
                        }}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Cotizar Nueva Obra</span>
                      </button>
                    )}
                  </div>

                  {selectedContactOrders.length === 0 ? (
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
                      No posee obras o pedidos registrados actualmente.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                      {selectedContactOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-indigo-700 text-xs">
                                {ord.numero_orden}
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold uppercase">
                                {ord.estado_logistico.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <span className="text-xs font-bold text-slate-900">
                              ${ord.total.toLocaleString('es-AR')}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-600 flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{ord.direccion_obra}</span>
                          </div>

                          {/* Items summary */}
                          {ord.items && ord.items.length > 0 && (
                            <div className="bg-white p-2 rounded-lg border border-slate-200/80 text-[11px] space-y-1">
                              {ord.items.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between text-slate-600">
                                  <span>• {item.ambiente}: {item.tipo_cortina.replace(/_/g, ' ')} ({item.tela_codigo})</span>
                                  <span className="font-semibold text-slate-800">${item.precio_total.toLocaleString('es-AR')}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200">
                            <span className="text-slate-400">
                              {ord?.creado_at ? new Date(ord.creado_at).toLocaleDateString('es-AR') : 'Reciente'}
                            </span>
                            <span
                              className={`font-semibold ${
                                ord.saldo_pendiente === 0 ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {ord.saldo_pendiente === 0 ? '100% Saldado' : `Saldo Pendiente: $${(ord.saldo_pendiente || 0).toLocaleString('es-AR')}`}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: HISTORIAL DE PROCESOS & PIPELINE */}
              {activeDrawerTab === 'procesos' && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Evolución de Procesos & Etapas
                  </h4>

                  {selectedContactOrders.length === 0 ? (
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
                      No hay procesos activos en el pipeline para este contacto.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {selectedContactOrders.map((ord) => (
                        <div key={ord.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-xs text-indigo-700">{ord.numero_orden}</span>
                            <span className="text-xs font-semibold text-slate-600">{ord.direccion_obra}</span>
                          </div>

                          {/* 8 Pipeline stages visual progression */}
                          <div className="grid grid-cols-4 gap-1.5 text-[10px]">
                            {[
                              { key: 'relevamiento', label: '1. Relevamiento' },
                              { key: 'presupuesto', label: '2. Presupuesto' },
                              { key: 'seña', label: '3. Seña Cobrada' },
                              { key: 'confeccion', label: '4. Confección' },
                              { key: 'qa', label: '5. Control Calidad' },
                              { key: 'logistica', label: '6. En Logística' },
                              { key: 'instalado', label: '7. Instalado' },
                              { key: 'saldado', label: '8. Saldado & Fin' },
                            ].map((step, sIdx) => {
                              const isCompleted = true; // Simplified visual indicator
                              return (
                                <div
                                  key={sIdx}
                                  className={`p-1.5 rounded text-center font-bold ${
                                    ord.saldo_pendiente === 0
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : sIdx < 5
                                      ? 'bg-indigo-100 text-indigo-800'
                                      : 'bg-slate-200 text-slate-600'
                                  }`}
                                >
                                  {step.label}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: REGISTRO DE COMUNICACIONES & CRM */}
              {activeDrawerTab === 'comunicaciones' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Log de Interacciones & CRM
                    </h4>
                    <button
                      type="button"
                      onClick={() => setIsLogComModalOpen(true)}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Registrar Comunicación</span>
                    </button>
                  </div>

                  {/* Log Communication Modal / Form */}
                  {isLogComModalOpen && (
                    <form onSubmit={handleSaveCommunication} className="p-3.5 bg-indigo-50/70 rounded-xl border border-indigo-200 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-indigo-950">
                          Nueva Interacción con el Contacto
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsLogComModalOpen(false)}
                          className="text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                            Canal / Tipo de Comunicación
                          </label>
                          <select
                            value={comTipo}
                            onChange={(e) => setComTipo(e.target.value as TipoRegistroComunicacion)}
                            className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                          >
                            <option value="whatsapp">💬 WhatsApp</option>
                            <option value="llamada">📞 Llamada Telefónica</option>
                            <option value="email">✉️ Correo Electrónico</option>
                            <option value="visita_obra">📐 Visita / Medición en Obra</option>
                            <option value="reunion_showroom">🏬 Reunión en Showroom</option>
                            <option value="envio_presupuesto">📄 Envío de Presupuesto</option>
                            <option value="reclamo_garantia">🔧 Servicio Técnico / Garantía</option>
                            <option value="nota_interna">📝 Nota Interna CRM</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                            Resultado de la Interacción
                          </label>
                          <select
                            value={comResultado}
                            onChange={(e) => setComResultado(e.target.value as any)}
                            className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                          >
                            <option value="exitoso">Exitoso / Conforme</option>
                            <option value="pendiente_respuesta">Pendiente de Respuesta</option>
                            <option value="visita_agendada">Visita Agendada</option>
                            <option value="presupuesto_solicitado">Presupuesto Solicitado</option>
                            <option value="conformidad">Aprobado / Conforme</option>
                            <option value="en_proceso">En Proceso</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                          Resumen / Minuta de la Conversación *
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={comResumen}
                          onChange={(e) => setComResumen(e.target.value)}
                          placeholder="Ej: Se comunicó para consultar fecha de instalación del motor Somfy..."
                          className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                          Próxima Acción / Recordatorio
                        </label>
                        <input
                          type="text"
                          value={comProximaAccion}
                          onChange={(e) => setComProximaAccion(e.target.value)}
                          placeholder="Ej: Llamar el viernes para coordinar horario de colocación"
                          className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsLogComModalOpen(false)}
                          className="px-3 py-1 bg-slate-200 text-slate-700 rounded text-xs font-semibold cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold shadow-xs cursor-pointer"
                        >
                          Guardar Registro
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List of communications */}
                  {(!selectedContact.comunicaciones || selectedContact.comunicaciones.length === 0) ? (
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
                      No hay registros de comunicaciones cargados aún. Usá el botón "+ Registrar Comunicación" para asentar llamadas, WhatsApps o visitas.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                      {selectedContact.comunicaciones.map((com) => {
                        const info = getComInfo(com.tipo);
                        const ComIcon = info.icon;
                        return (
                          <div
                            key={com.id}
                            className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${info.color}`}>
                                <ComIcon className="w-3 h-3" />
                                <span>{info.label}</span>
                              </span>
                              <span className="text-[10px] text-slate-400 font-medium">
                                {new Date(com.fecha).toLocaleString('es-AR', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })} • Por {com.operario_nombre}
                              </span>
                            </div>

                            <p className="text-xs text-slate-800 leading-relaxed font-medium">
                              {com.resumen}
                            </p>

                            {com.proxima_accion && (
                              <div className="text-[11px] text-amber-900 bg-amber-50 px-2 py-1 rounded border border-amber-200 flex items-center gap-1 font-semibold">
                                <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                                <span>Próxima acción: {com.proxima_accion}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: FINANZAS & PAGOS */}
              {activeDrawerTab === 'finanzas' && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Movimientos de Caja & Transacciones
                  </h4>

                  {selectedContactTransactions.length === 0 ? (
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
                      No hay transacciones registradas en caja vinculadas a este contacto.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedContactTransactions.map((tx) => (
                        <div
                          key={tx.id}
                          className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-800 block">{tx.concepto}</span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(tx.fecha).toLocaleDateString('es-AR')} • {tx.metodo_pago.toUpperCase()}
                            </span>
                          </div>
                          <span
                            className={`font-mono font-bold ${
                              tx.tipo === 'ingreso' ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {tx.tipo === 'ingreso' ? '+' : '-'}${tx.monto.toLocaleString('es-AR')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: CAMPOS PERSONALIZADOS & DATOS COMPLETOS */}
              {activeDrawerTab === 'campos' && (
                <div className="space-y-4">
                  {/* Fundamental data summary card */}
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                    <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                      Datos Fundamentales Registrados
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-slate-400 block">Nombre Completo:</span>
                        <span className="font-bold text-slate-800">{selectedContact.nombre} {selectedContact.apellido || ''}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Teléfono Principal:</span>
                        <span className="font-mono font-bold text-slate-800">{selectedContact.telefono}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Dirección:</span>
                        <span className="font-bold text-slate-800">{selectedContact.direccion}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Localidad / Ciudad:</span>
                        <span className="font-bold text-slate-800">{selectedContact.ciudad || 'CABA'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">CUIT / CUIL:</span>
                        <span className="font-mono font-bold text-slate-800">{selectedContact.cuit_cuil || 'No informado'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Email:</span>
                        <span className="font-bold text-slate-800 truncate block">{selectedContact.email}</span>
                      </div>
                    </div>
                  </div>

                  {/* Add dynamic field form in drawer */}
                  <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 space-y-2">
                    <span className="text-xs font-bold text-indigo-900 block">
                      + Agregar Campo Adicional a esta Ficha
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={drawerNewFieldKey}
                          onChange={(e) => setDrawerNewFieldKey(e.target.value)}
                          placeholder="Etiqueta (Ej: Horario de entrega)"
                          className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={drawerNewFieldValue}
                          onChange={(e) => setDrawerNewFieldValue(e.target.value)}
                          placeholder="Valor (Ej: De 14 a 17hs)"
                          className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          onClick={handleAddDrawerCustomField}
                          className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold cursor-pointer"
                        >
                          Guardar
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* List of custom fields */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Atributos & Campos Dinámicos
                    </h4>

                    {(!selectedContact.campos_personalizados || selectedContact.campos_personalizados.length === 0) ? (
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
                        No posee campos personalizados cargados aún.
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {selectedContact.campos_personalizados.map((field) => (
                          <div
                            key={field.id}
                            className="p-2.5 bg-white rounded-lg border border-slate-200 flex items-center justify-between text-xs shadow-2xs"
                          >
                            <div>
                              <span className="font-bold text-slate-800 mr-2">{field.clave}:</span>
                              <span className="text-slate-600">{field.valor}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                werkosStore.removeCampoPersonalizado(selectedContact.id, field.id);
                                showToast('Campo eliminado.');
                              }}
                              className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Bottom Actions */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-2 mt-6">
              <button
                type="button"
                onClick={() => {
                  setSelectedContactDetailId(null);
                  handleOpenEditModal(selectedContact);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Editar Ficha Completa</span>
              </button>

              {selectedContact.telefono && (
                <a
                  href={`https://wa.me/${selectedContact.telefono.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Enviar WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
