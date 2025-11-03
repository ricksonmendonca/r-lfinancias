import React, { useEffect, useMemo, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts'

const USERS = ['Rickson', 'Lorraine', 'Unificada']
const STORAGE_KEY = 'rl_financas_v8'
const CATEGORIES = ['Alimentação', 'Transporte', 'Moradia', 'Lazer', 'Saúde', 'Educação', 'Outros']
const COLORS = ['#10B981', '#F59E0B', '#EF4444'] // green,yellow,red

function formatCurrency(v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) }

export default function App() {
  const [currentUser, setCurrentUser] = useState('Unificada')
  const [data, setData] = useState({})
  const [metas, setMetas] = useState({})
  const [filterStart, setFilterStart] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0,10))
  const [filterEnd, setFilterEnd] = useState(new Date().toISOString().slice(0,10))

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      setData(parsed.data || { Rickson: { transactions: [] }, Lorraine: { transactions: [] } })
      setMetas(parsed.metas || {})
    } else {
      setData({ Rickson: { transactions: [] }, Lorraine: { transactions: [] } })
      const metaBase = {}
      CATEGORIES.forEach(c => metaBase[c] = 500)
      setMetas(metaBase)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, metas }))
  }, [data, metas])

  const allTransactions = useMemo(() => {
    if (currentUser === 'Unificada') {
      const r = data['Rickson']?.transactions || []
      const l = data['Lorraine']?.transactions || []
      return [...r, ...l]
    }
    return data[currentUser]?.transactions || []
  }, [data, currentUser])

  const filtered = useMemo(() => {
    const start = new Date(filterStart)
    const end = new Date(filterEnd)
    return allTransactions.filter((t) => {
      const d = new Date(t.date)
      return d >= start && d <= end
    })
  }, [allTransactions, filterStart, filterEnd])

  const gastosPorCategoria = useMemo(() => {
    const map = {}
    filtered.forEach(t => {
      if (t.type === 'expense') map[t.category] = (map[t.category] || 0) + t.amount
    })
    return CATEGORIES.map(cat => ({
      categoria: cat,
      gasto: map[cat] || 0,
      meta: metas[cat] || 0,
      perc: metas[cat] ? Math.min((map[cat] || 0) / metas[cat] * 100, 100) : 0,
      status: map[cat] > (metas[cat] || 0) ? 'ultrapassou' : (map[cat] >= (metas[cat] || 0) * 0.8 ? 'alerta' : 'ok')
    }))
  }, [filtered, metas])

  const totalMeta = useMemo(() => Object.values(metas).reduce((a,b)=>a+b,0), [metas])
  const totalGasto = useMemo(() => gastosPorCategoria.reduce((a,b)=>a+b.gasto,0), [gastosPorCategoria])
  const percTotal = totalMeta ? Math.min((totalGasto / totalMeta) * 100, 100) : 0
  const totalStatus = totalGasto > totalMeta ? 'ultrapassou' : (totalGasto >= totalMeta * 0.8 ? 'alerta' : 'ok')

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">R&L Finanças — Web</h1>
          <select value={currentUser} onChange={e=>setCurrentUser(e.target.value)}>
            {USERS.map(u=> <option key={u}>{u}</option>)}
          </select>
        </header>

        <section className="bg-white p-4 rounded shadow mb-6">
          <h2 className="font-semibold">Metas por Categoria (compartilhadas)</h2>
          <div style={{display:'grid', gridTemplateColumns:'1fr 120px 120px', gap:12, marginTop:12}}>
            {CATEGORIES.map(cat=>(
              <div key={cat} style={{borderBottom:'1px solid #eee', paddingBottom:8}}>
                <div style={{fontSize:13, color:'#333'}}>{cat}</div>
                <div style={{marginTop:6, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                  <div style={{fontSize:13}}>{formatCurrency(metas[cat]||0)}</div>
                  <input type="number" value={metas[cat]||0} onChange={e=>setMetas(m=>({...m, [cat]: Number(e.target.value)}))} style={{width:100}}/>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white p-4 rounded shadow mb-6">
          <h2 className="font-semibold">Progresso das Categorias</h2>
          {gastosPorCategoria.map(c=>(
            <div key={c.categoria} style={{marginTop:12, borderBottom:'1px solid #f0f0f0', paddingBottom:8}}>
              <div style={{display:'flex', justifyContent:'space-between'}}>
                <strong>{c.categoria}</strong>
                <span>{formatCurrency(c.gasto)} / {formatCurrency(c.meta)}</span>
              </div>
              <div style={{background:'#eee', height:10, borderRadius:6, overflow:'hidden', marginTop:6}}>
                <div style={{height:10, width:`${c.perc}%`, background: c.status==='ok' ? '#10B981' : c.status==='alerta' ? '#F59E0B' : '#EF4444'}} />
              </div>
              <div style={{fontSize:12, marginTop:6, color: c.status==='ultrapassou' ? '#B91C1C' : c.status==='alerta' ? '#92400E' : '#065F46'}}>
                {c.status==='ultrapassou' ? '⚠️ Ultrapassou a meta!' : c.status==='alerta' ? '⚠️ Próximo do limite.' : '✅ Dentro da meta.'}
              </div>
            </div>
          ))}
        </section>

        <section className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold">Cumprimento Total das Metas</h2>
          <div style={{marginTop:8}}>Total gasto: <strong>{formatCurrency(totalGasto)}</strong> de {formatCurrency(totalMeta)}</div>
          <div style={{background:'#eee', height:12, borderRadius:8, overflow:'hidden', marginTop:8}}>
            <div style={{height:12, width:`${percTotal}%`, background: totalStatus==='ok' ? '#10B981' : totalStatus==='alerta' ? '#F59E0B' : '#EF4444'}} />
          </div>

          <div style={{height:260, marginTop:12}}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gastosPorCategoria}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="categoria" />
                <YAxis />
                <Tooltip formatter={(v)=>formatCurrency(v)} />
                <Legend />
                <Bar dataKey="gasto" fill="#3B82F6" name="Gasto" />
                <Bar dataKey="meta" fill="#A3E635" name="Meta" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  )
}
