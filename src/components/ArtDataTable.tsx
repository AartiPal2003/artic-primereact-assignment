gimport React, { useEffect, useState, useCallback } from 'react'
import axios from 'axios'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Paginator } from 'primereact/paginator'
import { Checkbox } from 'primereact/checkbox'
import { Button } from 'primereact/button'

type ArtRow = {
  id: number
  title: string
  place_of_origin: string | null
  artist_display: string | null
  inscriptions: string | null
  date_start: number | null
  date_end: number | null
}

type ApiResponse = {
  pagination: {
    total: number
    limit: number
    offset: number
    total_pages: number
    current_page: number
  }
  data: any[]
}

const API = 'https://api.artic.edu/api/v1/artworks'

export default function ArtDataTable(){
  const [rows, setRows] = useState<ArtRow[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [totalRecords, setTotalRecords] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(12)
  // Store only selected IDs to avoid holding all rows in memory
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => {
    try {
      const raw = localStorage.getItem('selectedIds')
      return raw ? new Set(JSON.parse(raw)) : new Set<number>()
    } catch {
      return new Set<number>()
    }
  })

  // Local page selection state to drive DataTable checkboxes for current page
  const [pageSelection, setPageSelection] = useState<Record<number, boolean>>({})

  const fetchPage = useCallback(async (p:number) => {
    setLoading(true)
    try{
      const res = await axios.get<ApiResponse>(API, { params: { page: p, limit: rowsPerPage } })
      const apiData = res.data
      const mapped = apiData.data.map((r:any) => ({
        id: r.id,
        title: r.title,
        place_of_origin: r.place_of_origin,
        artist_display: r.artist_display,
        inscriptions: r.inscriptions,
        date_start: r.date_start,
        date_end: r.date_end
      })) as ArtRow[]
      setRows(mapped)
      setTotalRecords(apiData.pagination.total)
      // Build pageSelection for this page from selectedIds
      const ps: Record<number, boolean> = {}
      mapped.forEach(row => {
        ps[row.id] = selectedIds.has(row.id)
      })
      setPageSelection(ps)
    }catch(e){
      console.error('fetch error', e)
    }finally{
      setLoading(false)
    }
  }, [rowsPerPage, selectedIds])

  useEffect(() => {
    // on page change fetch
    fetchPage(page)
    // Always call API on page change per assignment rules
  }, [page, fetchPage])

  // When selectedIds changes, persist to localStorage
  useEffect(() => {
    localStorage.setItem('selectedIds', JSON.stringify(Array.from(selectedIds)))
  }, [selectedIds])

  const onRowCheckboxChange = (id:number, checked:boolean) => {
    setPageSelection(prev => ({ ...prev, [id]: checked }))
    setSelectedIds(prev => {
      const next = new Set(prev)
      if(checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const onSelectAllCurrentPage = (checked:boolean) => {
    // Toggle all ids in current page
    setPageSelection(prev => {
      const next = { ...prev }
      rows.forEach(r => {
        next[r.id] = checked
      })
      return next
    })
    setSelectedIds(prev => {
      const next = new Set(prev)
      rows.forEach(r => {
        if(checked) next.add(r.id)
        else next.delete(r.id)
      })
      return next
    })
  }

  const header = (
    <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
      <div>
        <Checkbox 
          onChange={e => onSelectAllCurrentPage(e.checked ?? false)} 
          checked={rows.length>0 && rows.every(r => pageSelection[r.id])}
        /> Select All on Page
      </div>
      <div>
        <strong>Page:</strong> {page}
      </div>
    </div>
  )

  const selectionTemplate = (rowData: ArtRow) => {
    return (
      <Checkbox 
        checked={!!pageSelection[rowData.id]}
        onChange={e => onRowCheckboxChange(rowData.id, e.checked ?? false)}
      />
    )
  }

  return (
    <div style={{display:'flex', gap: '1rem'}}>
      <div style={{flex:1}}>
        <DataTable value={rows} header={header} loading={loading} responsiveLayout="scroll">
          <Column body={selectionTemplate} style={{width:'3rem'}} />
          <Column field="title" header="Title" />
          <Column field="place_of_origin" header="Place of Origin" />
          <Column field="artist_display" header="Artist" />
          <Column field="inscriptions" header="Inscriptions" />
          <Column field="date_start" header="Date Start" />
          <Column field="date_end" header="Date End" />
        </DataTable>

        <div style={{marginTop: '0.5rem', display:'flex', justifyContent:'center'}}>
          <Paginator first={(page-1)*rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords}
            onPageChange={(e) => {
              const newPage = Math.floor((e.first ?? 0) / rowsPerPage) + 1
              setPage(newPage)
            }} />
        </div>
      </div>

      <div className="selection-panel">
        <h4>Selected items</h4>
        <p><strong>Total selected IDs:</strong> {selectedIds.size}</p>
        <div style={{maxHeight: '60vh', overflow:'auto'}}>
          {Array.from(selectedIds).map(id => (
            <div key={id} style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.25rem 0', borderBottom:'1px solid #eee'}}>
              <div>Artwork ID: {id}</div>
              <Button icon="pi pi-times" className="p-button-text" onClick={() => {
                // deselect
                setSelectedIds(prev => {
                  const next = new Set(prev)
                  next.delete(id)
                  return next
                })
                // if the deselected id is on current page, update pageSelection
                setPageSelection(prev => ({ ...prev, [id]: false }))
              }} />
            </div>
          ))}
          {selectedIds.size === 0 && <div>No selections yet.</div>}
        </div>
        <div style={{marginTop:'0.5rem'}}>
          <Button label="Clear All" onClick={() => {
            setSelectedIds(new Set())
            setPageSelection({})
          }} />
        </div>
      </div>
    </div>
  )
}
