<template>
    <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-5xl my-8">
            <div class="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50 rounded-t-xl">
            <div class="py-4 border-b border-gray-100 dark:border-gray-800">
                <div class="flex items-center gap-3 mb-2">
                    <h2 class="text-xl font-bold text-gray-900 dark:text-white">
                        Detalles del Expediente
                    </h2>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 ring-1 ring-inset ring-blue-700/10">
                        <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Revisión de Secretarías
                    </span>
                </div>
                <div class="flex flex-wrap items-center gap-x-3 mt-1.5 text-sm text-gray-500 dark:text-gray-400">
                    <span class="flex items-center gap-1.5">
                        No. Expediente: <span class="font-bold text-gray-900 dark:text-gray-200">{{ expediente?.id }}</span>
                    </span>

                    <span class="text-gray-300 dark:text-gray-700">|</span>

                    <span class="font-medium text-gray-700 dark:text-gray-300 italic">
                        {{ expediente?.nombre_asociado }}
                    </span>

                    <span>
                        Producto: <span class="font-semibold text-gray-800 dark:text-gray-200">{{ expediente?.numero_documento }}</span>
                    </span>

                    <span v-if="numeroContrato" class="ml-1 px-2 py-0.5 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-bold rounded-md border border-purple-100 dark:border-purple-800">
                        Contrato: {{ numeroContrato }}
                    </span>

                    <!-- Botón Ver PDF Escaneado -->
                    <div v-if="pathContrato" class="ml-2">
                        <button @click="verContrato" :disabled="loadingContrato"
                            class="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded-lg transition shadow-sm disabled:opacity-50">
                            <svg v-if="!loadingContrato" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
                            <svg v-else class="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            {{ loadingContrato ? 'CARGANDO...' : 'VER PDF ESCANEADO' }}
                        </button>
                    </div>
                </div>
            </div>

                <button @click="close" class="text-gray-400 hover:text-gray-500 focus:outline-none">
                    <span class="sr-only">Cerrar</span>
                    <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            
            <div class="p-6 overflow-y-auto max-h-[70vh]">
                 <div v-if="loadingDetalles" class="flex justify-center p-8">
                     <svg class="animate-spin h-8 w-8 text-verde-cope" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                       <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                       <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                </div>
                <div v-else class="space-y-8">
                     <!-- Rejection Alert -->
                    <div v-if="ultimoRechazo" class="mb-6 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded-r-md">
                        <div class="flex">
                            <div class="flex-shrink-0">
                                <svg class="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                                </svg>
                            </div>
                            <div class="ml-3">
                                <h3 class="text-sm leading-5 font-medium text-red-800 dark:text-red-200">
                                    Motivo del Regreso / Rechazo
                                </h3>
                                <div class="mt-2 text-sm leading-5 text-red-700 dark:text-red-300">
                                    <p class="font-medium italic">"{{ ultimoRechazo.observacion_rechazo }}"</p>
                                </div>
                            </div>
                        </div>
                    </div>

                     <!-- Garantías -->
                    <div>
                        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2 border-b pb-2 dark:border-gray-700">
                             <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-verde-cope" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Garantías Asociadas
                        </h3>
                         <div v-if="detallesData.garantias && detallesData.garantias.length > 0" class="grid gap-4">
                             <div v-for="g in detallesData.garantias" :key="g.id" class="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                                <div class="flex items-start justify-between">
                                    <h4 class="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                        {{ g.nombre }}
                                        <span class="text-xs font-normal text-gray-500 bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">ID: {{ g.id }}</span>
                                    </h4>
                                </div>
                                
                                <div class="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm" v-if="g.pivot">
                                    <!-- Codeudores -->
                                    <div class="bg-white dark:bg-gray-700/50 p-3 rounded-md">
                                        <h5 class="font-semibold text-gray-700 dark:text-gray-300 mb-2 border-b dark:border-gray-600 pb-1 uppercase text-[10px] tracking-wider">Principales / Codeudores</h5>
                                        <ul class="space-y-1">
                                            <li v-if="g.pivot.codeudor1"><span class="text-gray-500 dark:text-gray-400 font-bold">1.</span> {{ g.pivot.codeudor1 }}</li>
                                            <li v-if="g.pivot.codeudor2"><span class="text-gray-500 dark:text-gray-400 font-bold">2.</span> {{ g.pivot.codeudor2 }}</li>
                                            <li v-if="g.pivot.codeudor3"><span class="text-gray-500 dark:text-gray-400 font-bold">3.</span> {{ g.pivot.codeudor3 }}</li>
                                            <li v-if="!g.pivot.codeudor1 && !g.pivot.codeudor2 && !g.pivot.codeudor3" class="italic text-gray-400">Sin codeudores registrados</li>
                                        </ul>
                                    </div>
                                    <!-- Observaciones -->
                                    <div class="bg-white dark:bg-gray-700/50 p-3 rounded-md">
                                        <h5 class="font-semibold text-gray-700 dark:text-gray-300 mb-2 border-b dark:border-gray-600 pb-1 uppercase text-[10px] tracking-wider">Observaciones</h5>
                                         <ul class="space-y-1">
                                            <li v-if="g.pivot.observacion1"><span class="text-gray-500 dark:text-gray-400 font-bold">1.</span> {{ g.pivot.observacion1 }}</li>
                                            <li v-if="g.pivot.observacion2"><span class="text-gray-500 dark:text-gray-400 font-bold">2.</span> {{ g.pivot.observacion2 }}</li>
                                            <li v-if="g.pivot.observacion3"><span class="text-gray-500 dark:text-gray-400 font-bold">3.</span> {{ g.pivot.observacion3 }}</li>
                                            <li v-if="!g.pivot.observacion1 && !g.pivot.observacion2 && !g.pivot.observacion3" class="italic text-gray-400">Sin observaciones registradas</li>
                                        </ul>
                                    </div>

                                    <!-- Otras Garantías (Paired with index 4) -->
                                    <div v-if="g.pivot.codeudor4 || g.pivot.observacion4" class="col-span-1 md:col-span-2 pt-2 border-t border-gray-100 dark:border-gray-600 mt-1">
                                        <p class="text-[10px] font-black text-azul-cope dark:text-blue-400 uppercase tracking-[0.1em] mb-3">
                                            Otras Garantías
                                        </p>
                                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div class="bg-blue-50/50 dark:bg-blue-900/10 p-2 rounded border border-blue-100 dark:border-blue-900/30">
                                                <span class="block text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase mb-1">Título Garantía</span>
                                                <span class="text-gray-900 dark:text-white font-medium">{{ g.pivot.codeudor4 || '-' }}</span>
                                            </div>
                                            <div class="bg-blue-50/50 dark:bg-blue-900/10 p-2 rounded border border-blue-100 dark:border-blue-900/30">
                                                <span class="block text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase mb-1">Observación Garantía</span>
                                                <p class="text-gray-900 dark:text-white leading-tight italic">{{ g.pivot.observacion4 || '-' }}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                             </div>
                        </div>
                        <p v-else class="text-sm text-gray-500 italic bg-gray-50 dark:bg-gray-800/50 p-3 rounded">No hay garantías asociadas.</p>
                    </div>

                    <!-- Documentos -->
                    <div>
                        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2 border-b pb-2 dark:border-gray-700">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                            Documentos Vinculados
                        </h3>
                         <div v-if="detallesData.documentos && detallesData.documentos.length > 0" class="space-y-4">
                             <div v-for="d in detallesData.documentos" :key="d.id" class="bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                                <div class="bg-gray-100 dark:bg-gray-700 px-4 py-2 flex justify-between items-center">
                                    <div class="flex items-center gap-2">
                                        <span class="font-bold text-gray-700 dark:text-gray-200">{{ d.tipo_documento?.nombre || 'Documento' }}</span>
                                        <span class="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-2 py-0.5 rounded">No. Documento: {{ d.numero }}</span>
                                    </div>
                                    <span class="text-sm text-gray-500 dark:text-gray-400">{{ formatDate(d.fecha) }}</span>
                                </div>
                                <div class="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6 text-sm">
                                    
                                    <div class="col-span-1 md:col-span-2 lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4 mb-2 pb-2 border-b border-gray-200 dark:border-gray-600">
                                         <div>
                                            <span class="block text-xs text-gray-500 dark:text-gray-400 uppercase">Registro de Propiedad</span>
                                            <span class="font-medium text-gray-900 dark:text-white">{{ d.registro_propiedad?.nombre || 'N/A' }}</span>
                                        </div>
                                        <div>
                                            <span class="block text-xs text-gray-500 dark:text-gray-400 uppercase">Monto</span>
                                            <span class="font-medium text-gray-900 dark:text-white font-mono">{{ d.monto_poliza ? formatCurrency(d.monto_poliza) : 'N/A' }}</span>
                                        </div>
                                    </div>

                                    <div>
                                        <span class="block text-xs text-gray-500 dark:text-gray-400 uppercase">Finca / Folio / Libro / No. Dominio</span>
                                        <span class="text-gray-800 dark:text-gray-300">{{ d.no_finca || '-' }} / {{ d.folio || '-' }} / {{ d.libro || '-' }} / {{ d.no_dominio || '-' }}</span>
                                    </div>
                                    <div>
                                        <span class="block text-xs text-gray-500 dark:text-gray-400 uppercase">Referencia</span>
                                        <span class="text-gray-800 dark:text-gray-300">{{ d.referencia || 'N/A' }}</span>
                                    </div>
                                    <div class="md:col-span-2 lg:col-span-1">
                                        <span class="block text-xs text-gray-500 dark:text-gray-400 uppercase">Propietario / Titular</span>
                                        <span class="text-gray-800 dark:text-gray-300">{{ d.propietario || 'N/A' }}</span>
                                    </div>
                                     <div class="md:col-span-2 lg:col-span-1">
                                        <span class="block text-xs text-gray-500 dark:text-gray-400 uppercase">Autorizador / Notario</span>
                                        <span class="text-gray-800 dark:text-gray-300">{{ d.autorizador || 'N/A' }}</span>
                                    </div>
                                     <div class="col-span-1 md:col-span-2 lg:col-span-3 pt-2 border-t border-gray-100 dark:border-gray-700" v-if="d.observacion">
                                        <span class="block text-xs text-gray-500 dark:text-gray-400 uppercase">Observaciones</span>
                                        <p class="text-gray-700 dark:text-gray-300 italic">{{ d.observacion }}</p>
                                    </div>
                                </div>
                             </div>
                        </div>
                         <p v-else class="text-sm text-gray-500 italic bg-gray-50 dark:bg-gray-800/50 p-3 rounded">No hay documentos vinculados.</p>
                    </div>
                </div>
            </div>

            <!-- Footer con Acciones de Secretaría -->
            <div class="p-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-b-xl flex flex-col md:flex-row justify-end gap-3 flex-wrap">
                 <!-- Botón Cerrar (Siempre visible) -->
                 <button @click="close" class="px-5 py-2.5 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition shadow-sm">
                    Cerrar
                </button>

                <div class="w-full md:w-auto border-l border-gray-300 dark:border-gray-600 mx-2 hidden md:block"></div>


<button v-if="currentState >= 3 && !numeroContrato" 
        @click="handleAction('adjuntar-contrato')" 
        class="px-5 py-2.5 text-white bg-sky-600 rounded-lg hover:bg-sky-700 shadow-md transition flex items-center gap-2">
    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
    Agregar No. Contrato
</button>

                <!-- <button v-if="!numeroContrato" 
        @click="handleAction('adjuntar-contrato')" 
        class="px-5 py-2.5 text-white bg-sky-600 rounded-lg hover:bg-sky-700 shadow-md transition flex items-center gap-2">
    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
    Agregar No. Contrato
</button> -->

                <!-- Acción: Rechazar / Regresar (Visible si no es 3) -->
                <button v-if="currentState == 1 && !isArchivedView" @click="handleAction('rechazar')" class="px-5 py-2.5 text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-md transition flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Rechazar / Regresar
                </button>

                 <!-- Acción: Enviar a Archivo (Solo visible si estado 3) -->
                <button v-if="currentState >= 3 && !isArchivoActionTaken && !isArchivedView" @click="handleAction('archivo')" class="px-5 py-2.5 text-white bg-gray-600 rounded-lg hover:bg-gray-700 shadow-md transition flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                    Validar Envío a Archivo
                </button>

                 <!-- Acción: Enviar a Protocolo (Visible si estado 3) -->
                <button v-if="currentState === 3" @click="handleAction('protocolo')" class="px-5 py-2.5 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-md transition flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Enviar a legalizar
                </button>

                <!-- Acción: Archivar Administrativamente (Visible si f_aceptado_secretaria_credito existe, se tiene contrato, se validó envío a archivo y no está archivado) -->
                <button v-if="currentState >= 7 && hasFechaAceptadoSecretariaCredito && !!numeroContrato && isArchivoActionTaken && !isArchivadoAdministrativamente && !isArchivedView" @click="handleAction('archivar-admin')" class="px-5 py-2.5 text-white bg-teal-600 rounded-lg hover:bg-teal-700 shadow-md transition flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                    Archivar Administrativamente
                </button>

                 <!-- Acción: Aceptar / Validar (Visible si estado 1) -->
                 <button v-if="currentState === 1 && !isArchivedView" @click="handleAction('aceptar')" class="px-5 py-2.5 text-white bg-green-600 rounded-lg hover:bg-green-700 shadow-md transition flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Aceptar Expediente
                </button>

            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { openSafeUrl } from '@/utils/security'
import { ref, watch, computed } from 'vue'
import api from '@/api/axios'
import Swal from 'sweetalert2'
import { formatDate, formatCurrency } from '@/utils/formatters'

const props = defineProps<{
    show: boolean
    expediente: any
    isArchivedView?: boolean
    canArchiveAdmin?: boolean
}>()

const emit = defineEmits(['close', 'refresh'])

const loadingDetalles = ref(false)
const loadingContrato = ref(false)
const detallesData = ref<any>({})

watch(() => props.show, (newVal) => {
    if (newVal && props.expediente) {
        fetchDetalles()
    } else {
        detallesData.value = {}
    }
})

const ultimoRechazo = computed(() => {
    if (!detallesData.value?.expediente?.seguimientos || detallesData.value.expediente.seguimientos.length === 0) {
        return null;
    }
    const latest = detallesData.value.expediente.seguimientos[0];
    if (latest.id_estado === 2 && latest.observacion_rechazo) {
        return latest;
    }
    return null;
})

const fetchDetalles = async () => {
    loadingDetalles.value = true
    try {
        const res = await api.get(`/nuevos-expedientes/${props.expediente.id}/detalles`)
        if (res.data.success) {
            detallesData.value = res.data.data
        }
    } catch (error) {
        console.error(error)
        Swal.fire('Error', 'No se pudieron cargar los detalles.', 'error')
    } finally {
        loadingDetalles.value = false
    }
}

const handleAction = async (action: 'aceptar' | 'rechazar' | 'adjuntar-contrato' | 'archivo' | 'protocolo' | 'archivar-admin') => {
    console.log('Acción seleccionada:', action)
    
    if (action === 'rechazar') {
        const result = await Swal.fire({
            title: 'Rechazar / Regresar',
            text: "Por favor ingrese el motivo del rechazo:",
            input: 'textarea',
            inputPlaceholder: 'Escriba la observación aquí...',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Regresar a Asesores',
            cancelButtonText: 'Cancelar',
            inputValidator: (value) => {
                if (!value) {
                    return 'Debes escribir una observación'
                }
            }
        })

        if (result.isConfirmed) {
            try {
                const res = await api.post('/seguimiento/rechazar', {
                    expediente_id: props.expediente.id,
                    observacion: result.value
                })

                if (res.data.success) {
                    Swal.fire('Regresado', 'El expediente ha sido regresado a asesores.', 'success')
                    emit('refresh')
                    emit('close')
                }
            } catch (error: any) {
                console.error(error)
                Swal.fire('Error', error.response?.data?.message || 'Error al rechazar expediente.', 'error')
            }
        }
        return;
    }

    if (action === 'aceptar') {
        const result = await Swal.fire({
            title: '¿Aceptar Expediente?',
            text: "El expediente pasará a estado Aceptado (Estado 3) y se habilitará el envío a archivo.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10B981', // green-500
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, Aceptar',
            cancelButtonText: 'Cancelar'
        })

        if (result.isConfirmed) {
            try {
                const res = await api.post('/seguimiento/aceptar', {
                    expediente_id: props.expediente.id
                })
                if (res.data.success) {
                    Swal.fire('Aceptado', 'El expediente ha sido aceptado correctamente.', 'success')
                    emit('refresh')
                    emit('close')
                }
            } catch (error: any) {
                console.error(error)
                Swal.fire('Error', error.response?.data?.message || 'Error al aceptar expediente.', 'error')
            }
        }
        return;
    }

    if (action === 'adjuntar-contrato') {
        const result = await Swal.fire({
            title: 'Adjuntar Contrato',
            text: "Ingrese el número de contrato:",
            input: 'text',
            inputPlaceholder: 'Número de contrato...',
            icon: 'info',
            showCancelButton: true,
            confirmButtonColor: '#0ea5e9',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Guardar',
            cancelButtonText: 'Cancelar',
            inputValidator: (value) => {
                if (!value) {
                    return 'Debe ingresar un número de contrato'
                }
            }
        })

        if (result.isConfirmed) {
            try {
                const res = await api.post('/secretaria-agencia/adjuntar-contrato', {
                    id: props.expediente.id,
                    numero_contrato: result.value
                })

                if (res.data.success) {
                    Swal.fire('Guardado', 'Número de contrato adjuntado correctamente.', 'success')
                    emit('refresh')
                    emit('close')
                }
            } catch (error: any) {
                console.error(error)
                Swal.fire('Error', error.response?.data?.message || 'Error al adjuntar contrato.', 'error')
            }
        }
        return;
    }

    if (action === 'archivo') {
        const { value: formValues } = await Swal.fire({
            title: 'Enviar a Archivo',
            html:
                '<div class="text-left space-y-4">' +
                '<p class="text-sm font-medium text-gray-900">¿El expediente tiene garantía real y se va a enviar fisicamente?</p>' +
                '<div class="flex flex-col gap-2">' +
                '  <label class="flex flex-col p-2 rounded hover:bg-gray-50 cursor-pointer">' +
                '      <div class="flex items-center space-x-2">' +
                '          <input type="radio" name="swal-garantia" value="si" class="h-4 w-4 text-verde-cope focus:ring-verde-cope border-gray-300">' +
                '          <span class="text-gray-900 font-bold">Sí (Registrar envío físico)</span>' +
                '      </div>' +
                '      <span class="text-xs text-gray-500 ml-6 mt-1">Marque esta opción si va a enviar algún documento físico a archivo y razone en la observación de envío.</span>' +
                '  </label>' +
                '  <label class="flex flex-col p-2 rounded hover:bg-gray-50 cursor-pointer">' +
                '      <div class="flex items-center space-x-2">' +
                '          <input type="radio" name="swal-garantia" value="no" class="h-4 w-4 text-red-600 focus:ring-red-600 border-gray-300" checked>' +
                '          <span class="text-gray-900 font-bold">No (Solo registrar razón)</span>' +
                '      </div>' +
                '      <span class="text-xs text-gray-500 ml-6 mt-1">Marque esta opción si la garantía ya se encuentra en archivo pero se va a usar para este expediente, o cuando no aplica, razone en el campo observación de envío.</span>' +
                '  </label>' +
                '</div>' +
                '<label class="block text-sm font-medium text-gray-700 mt-2">Observación de Envío *</label>' +
                '<textarea id="swal-input-obs" class="w-full px-3 py-2 text-gray-700 border rounded-lg focus:outline-none focus:border-verde-cope" rows="3" placeholder="Ingrese detalles del envío..."></textarea>' +
                '</div>',
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Procesar Envío',
            cancelButtonText: 'Cancelar',
            preConfirm: () => {
                const radioSi = document.querySelector('input[name="swal-garantia"][value="si"]') as HTMLInputElement
                const garantia = radioSi.checked
                const obs = (document.getElementById('swal-input-obs') as HTMLInputElement).value
                
                if (!obs) {
                    Swal.showValidationMessage('Debe ingresar una observación')
                    return false
                }
                return { garantia: garantia, obs: obs }
            }
        })

        if (formValues) {
            const confirmResult = await Swal.fire({
                title: '¿Reviso Correctamente?',
                text: 'Si comete algún error, solo podrá corregirlo enviando un correo a informática. ¿Desea continuar?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#10B981',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Sí, proceder',
                cancelButtonText: 'Cancelar'
            })

            if (!confirmResult.isConfirmed) return;

            try {
                const res = await api.post('/seguimiento/enviar-archivo', {
                    expediente_id: props.expediente.id,
                    tiene_garantia_real: formValues.garantia,
                    observacion: formValues.obs
                })

                if (res.data.success) {
                    let msg = formValues.garantia 
                         ? 'Expediente marcado con Garantía Real y enviado.'
                         : 'Información registrada correctamente.';
                    
                    Swal.fire('Procesado', msg, 'success')
                    emit('refresh')
                    emit('close')
                }
            } catch (error: any) {
                console.error(error)
                Swal.fire('Error', error.response?.data?.message || 'Error al enviar a archivo.', 'error')
            }
        }
    }

    if (action === 'protocolo') {
        const result = await Swal.fire({
            title: '¿Enviar a Protocolo?',
            text: "El expediente será enviado a protocolo y permanecera en su buzon, una vez aceptado se la habilitara el boton de archivar y cambiara a la seccion Archivado Administrativo.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#4F46E5', // indigo-600
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, Enviar',
            cancelButtonText: 'Cancelar'
        })

        if (result.isConfirmed) {
            try {
                const res = await api.post('/seguimiento/enviar-protocolo', {
                    expediente_id: props.expediente.id
                })
                if (res.data.success) {
                    Swal.fire('Enviado', 'El expediente ha sido enviado a protocolo.', 'success')
                    emit('refresh')
                    emit('close')
                }
            } catch (error: any) {
                console.error(error)
                Swal.fire('Error', error.response?.data?.message || 'Error al enviar a protocolo.', 'error')
            }
        }
        return;
    }

    if (action === 'archivar-admin') {
        const { value: confirmacion } = await Swal.fire({
            title: '¿Confirmar Archivo Administrativo?',
            text: 'Escriba "Si" para confirmar que desea archivar administrativamente este expediente. Esto lo moverá a la bandeja de Archivados.',
            input: 'text',
            inputPlaceholder: 'Escriba "Si"',
            showCancelButton: true,
            confirmButtonText: 'Archivar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#d33',
            inputValidator: (value) => {
                if (!value || value.toLowerCase() !== 'si') {
                    return 'Debe escribir "Si" para confirmar.'
                }
            }
        })

        if (!confirmacion) return

        loadingDetalles.value = true
        try {
            await api.post('/secretaria-agencia/archivar-administrativamente', {
                id: props.expediente.id
            })

            Swal.fire('Archivado', 'El expediente ha sido archivado administrativamente.', 'success')
            emit('refresh')
            emit('close')
        } catch (error: any) {
            console.error(error)
            Swal.fire('Error', error.response?.data?.message || 'No se pudo archivar el expediente.', 'error')
        } finally {
            loadingDetalles.value = false
        }
    }
}

const currentState = computed(() => {
    if (!detallesData.value?.expediente?.seguimientos || detallesData.value.expediente.seguimientos.length === 0) return 0;
    return detallesData.value.expediente.seguimientos[0].id_estado;
})

const isArchivoActionTaken = computed(() => {
    if (!detallesData.value?.expediente?.seguimientos || detallesData.value.expediente.seguimientos.length === 0) return false;
    const latest = detallesData.value.expediente.seguimientos[0];
    // If state is 3 AND we have a value for 'enviado_a_archivos' (Si/No) or an observation
    // Since default might be 'No' from migration (if we didn't migrate nullable), checking observation is safer for "action taken"
    // But user wants it to disappear.
    // If the backend defaults to 'No' on creation/reset, then 'No' doesn't mean action taken.
    // However, we only set 'observacion_envio' when doing this specific action in State 3.
    return !!latest.observacion_envio;
})

const isArchivadoAdministrativamente = computed(() => {
    if (!detallesData.value?.expediente?.seguimientos || detallesData.value.expediente.seguimientos.length === 0) return false;
    const latest = detallesData.value.expediente.seguimientos[0];
    return latest.archivo_administrativo === 'Si';
})

const hasFechaAceptadoSecretariaCredito = computed(() => {
    // Check in detallesData (loaded from API)
    if (detallesData.value?.expediente?.fechas?.f_aceptado_secretaria_credito) {
        return true;
    }
    // Fallback/Early check in props (if available in list view)
    if (props.expediente?.fechas?.f_aceptado_secretaria_credito) {
        return true;
    }
    return false;
})

const pathContrato = computed(() => {
    return detallesData.value?.expediente?.seguimientos?.[0]?.path_contrato || null;
})

const numeroContrato = computed(() => {
    if (!detallesData.value?.expediente?.seguimientos || detallesData.value.expediente.seguimientos.length === 0) return null;
    const latest = detallesData.value.expediente.seguimientos[0];
    return latest.numero_contrato;
})

const close = () => {
    emit('close')
}

const verContrato = async () => {
  const idExpediente = props.expediente?.id || detallesData.value?.expediente?.id;
  if (!idExpediente) return
  
  loadingContrato.value = true
  try {
    const res = await api.get(`/secretaria-credito/ver-contrato/${idExpediente}`)
    if (res.data.success && res.data.url) {
      openSafeUrl(res.data.url)
    } else {
        throw new Error(res.data.message || 'Error al obtener URL del contrato.')
    }
  } catch (err: any) {
    console.error("Error obteniendo contrato:", err)
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.message || 'No se pudo obtener el acceso al contrato escaneado.'
    })
  } finally {
    loadingContrato.value = false
  }
}
</script>
