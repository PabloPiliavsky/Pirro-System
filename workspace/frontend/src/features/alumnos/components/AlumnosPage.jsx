// Anchored to REQ-ALU-001, REQ-ALU-006, REQ-ALU-007
import { useState, useEffect } from 'react'
import { useAlumnos } from '../hooks/useAlumnos'
import { AlumnosPageHeader } from './AlumnosPageHeader'
import { AlumnosFilterBar } from './AlumnosFilterBar'
import { AlumnosPageGrid } from './AlumnosPageGrid'
import { AlumnosModals } from './AlumnosModals'
import { PaginationBar } from '@/components/shared/PaginationBar'
import { VStack } from '@/components/ui/VStack'

const ALUMNOS_PAGE_SIZE = 10

export function AlumnosPage() {
  const {
    alumnos,
    filteredAlumnos,
    gimnasios,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    selectedGimnasioId,
    setSelectedGimnasioId,
    statusFilter,
    setStatusFilter,
    reload,
    handleCreate,
    handleUpdate,
    handleToggleEstado,
  } = useAlumnos()

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingAlumno, setEditingAlumno] = useState(null)
  const [viewingFichaAlumnoId, setViewingFichaAlumnoId] = useState(null)
  const [bajaTargetAlumno, setBajaTargetAlumno] = useState(null)
  const [bajaSubmitting, setBajaSubmitting] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(ALUMNOS_PAGE_SIZE)

  useEffect(() => {
    setPage(1)
  }, [searchTerm, selectedGimnasioId, statusFilter, pageSize])

  const isShowAll = pageSize === 'all'
  const numericPageSize = isShowAll ? filteredAlumnos.length || 1 : Number(pageSize)
  const totalPages = isShowAll ? 1 : Math.max(1, Math.ceil(filteredAlumnos.length / numericPageSize))
  const safePage = Math.min(page, totalPages)
  const paginatedAlumnos = isShowAll
    ? filteredAlumnos
    : filteredAlumnos.slice((safePage - 1) * numericPageSize, safePage * numericPageSize)

  const viewingFichaAlumno = viewingFichaAlumnoId
    ? alumnos.find((al) => al.id_persona === viewingFichaAlumnoId) || null
    : null

  const handleConfirmarBaja = async (idPersona) => {
    setBajaSubmitting(true)
    await handleToggleEstado(idPersona, false)
    setBajaSubmitting(false)
    setBajaTargetAlumno(null)
  }

  return (
    <VStack className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6">
      <AlumnosPageHeader
        totalCount={alumnos.length}
        onOpenCreate={() => setIsCreateOpen(true)}
      />

      <AlumnosFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        gimnasios={gimnasios}
        selectedGimnasioId={selectedGimnasioId}
        onGimnasioChange={setSelectedGimnasioId}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
      />

      <AlumnosPageGrid
        loading={loading}
        error={error}
        alumnos={paginatedAlumnos}
        onVerFicha={(al) => setViewingFichaAlumnoId(al.id_persona)}
        onEdit={(al) => setEditingAlumno(al)}
        onSolicitarBaja={(al) => setBajaTargetAlumno(al)}
        onReactivar={(id) => handleToggleEstado(id, true)}
      />

      <PaginationBar
        currentPage={safePage}
        totalItems={filteredAlumnos.length}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        itemLabel="alumnos"
      />

      <AlumnosModals
        isCreateOpen={isCreateOpen}
        editingAlumno={editingAlumno}
        viewingFichaAlumno={viewingFichaAlumno}
        bajaTargetAlumno={bajaTargetAlumno}
        bajaSubmitting={bajaSubmitting}
        gimnasios={gimnasios}
        onCloseCreate={() => setIsCreateOpen(false)}
        onCloseEdit={() => setEditingAlumno(null)}
        onCloseFicha={() => setViewingFichaAlumnoId(null)}
        onCloseBaja={() => setBajaTargetAlumno(null)}
        onFichaUpdated={reload}
        onSaveCreate={handleCreate}
        onSaveEdit={handleUpdate}
        onConfirmBaja={handleConfirmarBaja}
      />
    </VStack>
  )
}

export default AlumnosPage
