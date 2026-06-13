import { useState, useEffect } from 'react'
import { ChefHat, Plus, Search, Clock, Users, Trash2, BookOpen, Star, Filter } from 'lucide-react'

const ACCENT = '#ef4444'

interface Recipe {
  id: string
  title: string
  category: string
  servings: number
  time: number
  ingredients: string[]
  steps: string[]
  notes: string
  starred: boolean
  created: string
}

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Drink', 'Other']

export default function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Recipe | null>(null)
  const [adding, setAdding] = useState(false)
  const [scale, setScale] = useState(1)
  const [catFilter, setCatFilter] = useState('All')
  const [form, setForm] = useState<Partial<Recipe & { ingText: string; stepsText: string }>>({})

  useEffect(() => {
    const saved = localStorage.getItem('cv_recipes')
    if (saved) setRecipes(JSON.parse(saved))
  }, [])

  function save(list: Recipe[]) { setRecipes(list); localStorage.setItem('cv_recipes', JSON.stringify(list)) }

  function addRecipe() {
    if (!form.title?.trim()) return
    const ings = (form.ingText || '').split('\n').map(s => s.trim()).filter(Boolean)
    const stps = (form.stepsText || '').split('\n').map(s => s.trim()).filter(Boolean)
    const r: Recipe = { id: Date.now().toString(), title: form.title.trim(), category: form.category || 'Other', servings: Number(form.servings) || 4, time: Number(form.time) || 30, ingredients: ings, steps: stps, notes: form.notes || '', starred: false, created: new Date().toISOString() }
    save([r, ...recipes])
    setAdding(false)
    setForm({})
  }

  function deleteRecipe(id: string) { save(recipes.filter(r => r.id !== id)); setSelected(null) }
  function toggleStar(id: string) { save(recipes.map(r => r.id === id ? { ...r, starred: !r.starred } : r)); if (selected?.id === id) setSelected({ ...selected, starred: !selected.starred }) }

  function scaleAmount(ing: string): string {
    return ing.replace(/(\d+(?:\.\d+)?)/g, (_, n) => {
      const scaled = parseFloat(n) * scale
      return Number.isInteger(scaled) ? String(scaled) : scaled.toFixed(1)
    })
  }

  const filtered = recipes.filter(r => {
    const q = search.toLowerCase()
    const matchQ = !q || r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)
    const matchC = catFilter === 'All' || r.category === catFilter
    return matchQ && matchC
  })

  if (selected) return (
    <div style={{ background: '#0f0f0a', minHeight: '100vh', fontFamily: 'Inter,sans-serif', color: '#fff', padding: '1.5rem' }}>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <button onClick={() => { setSelected(null); setScale(1) }} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 14 }}>← Recipes</button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => toggleStar(selected.id)} style={{ background: '#1e1e0f', border: 'none', borderRadius: 8, padding: '0.5rem', cursor: 'pointer', color: selected.starred ? '#f59e0b' : '#475569' }}><Star size={16} fill={selected.starred ? '#f59e0b' : 'none'} /></button>
            <button onClick={() => deleteRecipe(selected.id)} style={{ background: '#1e1e0f', border: 'none', borderRadius: 8, padding: '0.5rem', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={16} /></button>
          </div>
        </div>

        <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 8 }}>{selected.title}</h1>
        <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
          <span style={{ color: '#94a3b8', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={13} style={{ color: ACCENT }} /> {selected.time} min</span>
          <span style={{ color: '#94a3b8', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}><Users size={13} style={{ color: ACCENT }} /> {selected.servings} servings</span>
          <span style={{ background: ACCENT + '22', color: ACCENT, borderRadius: 20, padding: '0.15rem 0.7rem', fontSize: 12 }}>{selected.category}</span>
        </div>

        {selected.ingredients.length > 0 && (
          <div style={{ background: '#1a1a0f', borderRadius: 16, padding: '1.2rem', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>Ingredients</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: '#64748b', fontSize: 12 }}>Scale:</span>
                {[0.5, 1, 2, 3].map(s => <button key={s} onClick={() => setScale(s)} style={{ background: scale === s ? ACCENT : '#2a2a1f', border: 'none', borderRadius: 6, padding: '0.2rem 0.5rem', color: scale === s ? '#fff' : '#888', fontSize: 12, cursor: 'pointer' }}>{s}×</button>)}
              </div>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {selected.ingredients.map((ing, i) => (
                <li key={i} style={{ padding: '0.4rem 0', borderBottom: '1px solid #2a2a1f', color: '#cbd5e1', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: ACCENT, fontSize: 10 }}>●</span>{scaleAmount(ing)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {selected.steps.length > 0 && (
          <div style={{ background: '#1a1a0f', borderRadius: 16, padding: '1.2rem', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Instructions</h3>
            <ol style={{ padding: 0, margin: 0, listStyle: 'none' }}>
              {selected.steps.map((step, i) => (
                <li key={i} style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
                  <span style={{ background: ACCENT, color: '#fff', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                  <p style={{ color: '#cbd5e1', fontSize: 14, lineHeight: 1.6, margin: 0, paddingTop: 2 }}>{step}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {selected.notes && <div style={{ background: '#1a1a0f', borderRadius: 16, padding: '1.2rem' }}><h3 style={{ fontSize: 14, color: '#64748b', marginBottom: 8 }}>Notes</h3><p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.6 }}>{selected.notes}</p></div>}
      </div>
    </div>
  )

  return (
    <div style={{ background: '#0f0f0a', minHeight: '100vh', fontFamily: 'Inter,sans-serif', color: '#fff', padding: '1.5rem' }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ChefHat size={26} style={{ color: ACCENT }} />
            <h1 style={{ fontSize: 22, fontWeight: 800 }}>CookbookVault</h1>
          </div>
          <button onClick={() => { setAdding(true); setForm({ category: 'Dinner', servings: 4, time: 30 }) }} style={{ background: ACCENT, border: 'none', borderRadius: 12, padding: '0.6rem 1.2rem', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={16} /> Add Recipe</button>
        </div>

        {adding && (
          <div style={{ background: '#1a1a0f', borderRadius: 16, padding: '1.5rem', marginBottom: 16, border: '1px solid #2a2a1f' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>New Recipe</h3>
            <input value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Recipe title *" style={{ width: '100%', background: '#0f0f0a', border: '1px solid #2a2a1f', borderRadius: 8, padding: '0.6rem', color: '#fff', fontSize: 14, marginBottom: 10, boxSizing: 'border-box' }} />
            <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
              <div style={{ flex: 1 }}>
                <label style={{ color: '#64748b', fontSize: 12, display: 'block', marginBottom: 4 }}>Category</label>
                <select value={form.category || 'Dinner'} onChange={e => setForm({ ...form, category: e.target.value })} style={{ width: '100%', background: '#0f0f0a', border: '1px solid #2a2a1f', borderRadius: 8, padding: '0.6rem', color: '#fff', fontSize: 13 }}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ color: '#64748b', fontSize: 12, display: 'block', marginBottom: 4 }}>Servings</label>
                <input type="number" value={form.servings || ''} onChange={e => setForm({ ...form, servings: Number(e.target.value) })} style={{ width: '100%', background: '#0f0f0a', border: '1px solid #2a2a1f', borderRadius: 8, padding: '0.6rem', color: '#fff', fontSize: 13, boxSizing: 'border-box' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ color: '#64748b', fontSize: 12, display: 'block', marginBottom: 4 }}>Time (min)</label>
                <input type="number" value={form.time || ''} onChange={e => setForm({ ...form, time: Number(e.target.value) })} style={{ width: '100%', background: '#0f0f0a', border: '1px solid #2a2a1f', borderRadius: 8, padding: '0.6rem', color: '#fff', fontSize: 13, boxSizing: 'border-box' }} />
              </div>
            </div>
            <label style={{ color: '#64748b', fontSize: 12, display: 'block', marginBottom: 4 }}>Ingredients (one per line)</label>
            <textarea value={form.ingText || ''} onChange={e => setForm({ ...form, ingText: e.target.value })} placeholder="2 cups flour&#10;1 tsp salt&#10;3 eggs" rows={5} style={{ width: '100%', background: '#0f0f0a', border: '1px solid #2a2a1f', borderRadius: 8, padding: '0.6rem', color: '#fff', fontSize: 13, resize: 'vertical', boxSizing: 'border-box', marginBottom: 10 }} />
            <label style={{ color: '#64748b', fontSize: 12, display: 'block', marginBottom: 4 }}>Steps (one per line)</label>
            <textarea value={form.stepsText || ''} onChange={e => setForm({ ...form, stepsText: e.target.value })} placeholder="Mix dry ingredients&#10;Add wet ingredients&#10;Bake at 350°F" rows={5} style={{ width: '100%', background: '#0f0f0a', border: '1px solid #2a2a1f', borderRadius: 8, padding: '0.6rem', color: '#fff', fontSize: 13, resize: 'vertical', boxSizing: 'border-box', marginBottom: 10 }} />
            <input value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Notes (optional)" style={{ width: '100%', background: '#0f0f0a', border: '1px solid #2a2a1f', borderRadius: 8, padding: '0.6rem', color: '#fff', fontSize: 13, marginBottom: 12, boxSizing: 'border-box' }} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={addRecipe} style={{ background: ACCENT, border: 'none', borderRadius: 10, padding: '0.6rem 1.2rem', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Save Recipe</button>
              <button onClick={() => { setAdding(false); setForm({}) }} style={{ background: '#2a2a1f', border: 'none', borderRadius: 10, padding: '0.6rem 1.2rem', color: '#888', fontSize: 14, cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        )}

        <div style={{ position: 'relative', marginBottom: 12 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search recipes..." style={{ width: '100%', background: '#1a1a0f', border: '1px solid #2a2a1f', borderRadius: 10, padding: '0.7rem 0.7rem 0.7rem 36px', color: '#fff', fontSize: 14, boxSizing: 'border-box' }} />
        </div>

        <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
          {['All', ...CATEGORIES].map(c => <button key={c} onClick={() => setCatFilter(c)} style={{ background: catFilter === c ? ACCENT : '#1a1a0f', border: 'none', borderRadius: 8, padding: '0.3rem 0.7rem', color: catFilter === c ? '#fff' : '#64748b', fontSize: 12, cursor: 'pointer' }}>{c}</button>)}
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#334155' }}>
            <ChefHat size={40} style={{ marginBottom: 12, opacity: 0.4 }} />
            <p>{recipes.length === 0 ? 'No recipes yet. Add your first!' : 'No recipes found'}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
            {filtered.map(r => (
              <div key={r.id} onClick={() => { setSelected(r); setScale(1) }} style={{ background: '#1a1a0f', borderRadius: 14, padding: '1.2rem', cursor: 'pointer', border: '1px solid #2a2a1f' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, flex: 1 }}>{r.title}</h3>
                  {r.starred && <Star size={14} style={{ color: '#f59e0b', flexShrink: 0 }} fill="#f59e0b" />}
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ background: ACCENT + '22', color: ACCENT, borderRadius: 20, padding: '0.15rem 0.6rem', fontSize: 11 }}>{r.category}</span>
                  <span style={{ color: '#64748b', fontSize: 12, display: 'flex', alignItems: 'center', gap: 3 }}><Clock size={11} /> {r.time}m</span>
                  <span style={{ color: '#64748b', fontSize: 12, display: 'flex', alignItems: 'center', gap: 3 }}><Users size={11} /> {r.servings}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
