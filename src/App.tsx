import React from 'react'
import ArtDataTable from './components/ArtDataTable'

export default function App(){
  return (
    <div className="app-container">
      <div className="header">
        <h2>Art Institute - Server-side Paginated Table (Vite + TS)</h2>
      </div>
      <ArtDataTable />
    </div>
  )
}
