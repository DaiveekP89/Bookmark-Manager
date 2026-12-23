import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark, Search, Plus, LayoutGrid, List, Star, Folder, Globe2,
  Clock3, Settings2, X, ExternalLink, Trash2, Pencil, ArrowUpRight,
  Command, Sparkles, Check, Menu
} from "lucide-react";
import "./styles.css";

const starter = [
  { id: 1, title: "Awwwards", url: "https://www.awwwards.com", category: "Design", note: "Daily inspiration for thoughtful digital experiences.", favorite: true, added: "Today" },
  { id: 2, title: "Frontend Mentor", url: "https://www.frontendmentor.io", category: "Development", note: "Practice frontend skills with real-world challenges.", favorite: false, added: "Today" },
  { id: 3, title: "The Browser Company", url: "https://thebrowser.company", category: "Inspiration", note: "A fresh perspective on how the web can feel.", favorite: true, added: "Yesterday" },
  { id: 4, title: "CSS-Tricks", url: "https://css-tricks.com", category: "Development", note: "Useful articles, snippets and CSS ideas.", favorite: false, added: "Yesterday" },
  { id: 5, title: "Unsplash", url: "https://unsplash.com", category: "Photography", note: "Beautiful images for creative projects.", favorite: false, added: "Oct 18" },
  { id: 6, title: "Linear", url: "https://linear.app", category: "Productivity", note: "A clean approach to managing product work.", favorite: true, added: "Oct 16" }
];
const categories = ["All bookmarks", "Favorites", "Design", "Development", "Inspiration", "Productivity", "Photography"];
const getDomain = (url) => { try { return new URL(url).hostname.replace(/^www\\./, ""); } catch { return url; } };
const getFavicon = (url) => `https://www.google.com/s2/favicons?domain=${getDomain(url)}&sz=64`;

function App() {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem("keepsake-bookmarks")) || starter; } catch { return starter; }
  });
  const [active, setActive] = useState("All bookmarks");
  const [query, setQuery] = useState("");
  const [view, setView] = useState("grid");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [form, setForm] = useState({ title: "", url: "", category: "Development", note: "" });
  const [toast, setToast] = useState("");
  const searchRef = useRef(null);

  useEffect(() => localStorage.setItem("keepsake-bookmarks", JSON.stringify(items)), [items]);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === "Escape") { setModal(false); setMobileOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => items.filter((item) => {
    const matchesCategory = active === "All bookmarks" || (active === "Favorites" ? item.favorite : item.category === active);
    const q = query.toLowerCase();
    return matchesCategory && [item.title, item.url, item.category, item.note].join(" ").toLowerCase().includes(q);
  }), [items, active, query]);

  const openAdd = () => { setEditing(null); setForm({ title: "", url: "", category: "Development", note: "" }); setModal(true); };
  const openEdit = (item) => { setEditing(item.id); setForm({ title: item.title, url: item.url, category: item.category, note: item.note || "" }); setModal(true); };
  const save = (e) => {
    e.preventDefault();
    let url = form.url.trim();
   if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    try { new URL(url); } catch { setToast("Please enter a valid website URL."); return; }
    if (!form.title.trim()) { setToast("Give this bookmark a name first."); return; }
    if (editing) {
      setItems((old) => old.map((x) => x.id === editing ? { ...x, ...form, url } : x));
      setToast("Bookmark updated");
    } else {
      setItems((old) => [{ ...form, url, id: Date.now(), favorite: false, added: "Just now" }, ...old]);
      setToast("Saved to your collection");
    }
    setModal(false);
  };
  const remove = (id) => { setItems((old) => old.filter((x) => x.id !== id)); setToast("Bookmark removed"); };
  const toggleFavorite = (id) => setItems((old) => old.map((x) => x.id === id ? { ...x, favorite: !x.favorite } : x));

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Bookmark size={19} fill="currentColor" /></div><span>keepsake<span className="brand-dot">.</span></span><button className="mobile-close icon-btn" onClick={() => setMobileOpen(false)}><X size={18}/></button></div>
      <button className="add-button" onClick={openAdd}><Plus size={17}/> Add a bookmark <span className="shortcut">⌘ N</span></button>
      <div className="side-label">LIBRARY</div>
      <nav className="nav-list">
        {categories.map((c) => <button key={c} className={`nav-item ${active === c ? "selected" : ""}`} onClick={() => { setActive(c); setMobileOpen(false); }}>
          {c === "All bookmarks" ? <LayoutGrid size={17}/> : c === "Favorites" ? <Star size={17}/> : <Folder size={17}/>}
          <span>{c}</span>{c === "All bookmarks" && <span className="nav-count">{items.length}</span>}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="storage-card"><div className="storage-icon"><Sparkles size={16}/></div><div><strong>Your space, your pace.</strong><p>A little corner of the internet, saved for later.</p></div></div>
        <button className="nav-item settings"><Settings2 size={17}/><span>Preferences</span></button>
        <div className="profile"><div className="avatar">D</div><div><strong>Your workspace</strong><small>Personal library</small></div><span className="profile-more">···</span></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <button className="mobile-menu icon-btn" onClick={() => setMobileOpen(true)}><Menu size={20}/></button>
        <div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div>
        <div className="top-actions"><div className="search-wrap"><Search size={16}/><input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search anything..." /><kbd>⌘ K</kbd></div><button className="top-add" onClick={openAdd}><Plus size={16}/> <span>New bookmark</span></button></div>
      </header>

      <section className="content">
        <motion.div className="intro" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>
          <div className="eyebrow"><span className="eyebrow-line"/> YOUR PERSONAL CORNER OF THE INTERNET</div>
          <div className="intro-row"><div><h1>Keep what<br/><em>inspires you.</em></h1><p className="intro-copy">Good finds deserve a place to stay. Collect the links, ideas<br className="desktop-only"/> and little discoveries you don't want to lose.</p></div><div className="intro-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-card"><Bookmark size={29}/><span>saved for later</span></div><span className="art-spark spark-a">✳</span><span className="art-spark spark-b">✦</span></div></div>
        </motion.div>

        <div className="stats-row">
          <div className="stat"><span className="stat-icon"><Bookmark size={15}/></span><div><strong>{items.length.toString().padStart(2,"0")}</strong><small>Saved links</small></div></div>
          <div className="stat"><span className="stat-icon"><Star size={15}/></span><div><strong>{items.filter(x => x.favorite).length.toString().padStart(2,"0")}</strong><small>Favourites</small></div></div>
          <div className="stat"><span className="stat-icon"><Folder size={15}/></span><div><strong>{new Set(items.map(x => x.category)).size.toString().padStart(2,"0")}</strong><small>Collections</small></div></div>
        </div>

        <section className="bookmarks-section">
          <div className="section-heading"><div><div className="eyebrow muted-eyebrow">THE GOOD STUFF</div><h2>{active}</h2><p>{filtered.length} {filtered.length === 1 ? "bookmark" : "bookmarks"} worth keeping</p></div><div className="view-toggle"><button className={view === "grid" ? "active" : ""} onClick={() => setView("grid")} aria-label="Grid view"><LayoutGrid size={17}/></button><button className={view === "list" ? "active" : ""} onClick={() => setView("list")} aria-label="List view"><List size={18}/></button></div></div>
          {filtered.length ? <motion.div layout className={`bookmark-grid ${view === "list" ? "list-view" : ""}`}>
            <AnimatePresence mode="popLayout">
              {filtered.map((item, index) => <BookmarkCard key={item.id} item={item} index={index} onEdit={openEdit} onDelete={remove} onFavorite={toggleFavorite} view={view}/>)}
            </AnimatePresence>
          </motion.div> : <div className="empty-state"><div className="empty-icon"><Bookmark size={23}/></div><h3>Nothing saved here. Yet.</h3><p>{query ? "Try a different search, or clear the search field." : "When you find something worth keeping, it'll live right here."}</p>{!query && <button className="add-button small" onClick={openAdd}><Plus size={16}/> Save your first link</button>}</div>}
        </section>
        <footer><span>Made for the curious.</span><span>KEEP THE GOOD THINGS CLOSE <span className="footer-star">✳</span></span></footer>
      </section>
    </main>

    <AnimatePresence>{modal && <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={(e) => e.target === e.currentTarget && setModal(false)}><motion.div className="modal" initial={{opacity:0,y:18,scale:.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:12,scale:.98}} transition={{duration:.2}}><div className="modal-head"><div><span className="eyebrow muted-eyebrow">{editing ? "MAKE IT YOURS" : "SAVE SOMETHING GOOD"}</span><h2>{editing ? "Edit bookmark" : "New bookmark"}</h2></div><button className="icon-btn" onClick={() => setModal(false)}><X size={19}/></button></div><form onSubmit={save}><label>NAME<input autoFocus placeholder="e.g. A beautiful website" value={form.title} onChange={e => setForm({...form,title:e.target.value})}/></label><label>WEBSITE URL<input placeholder="https://example.com" value={form.url} onChange={e => setForm({...form,url:e.target.value})}/></label><label>COLLECTION<select value={form.category} onChange={e => setForm({...form,category:e.target.value})}>{categories.filter(c => !["All bookmarks","Favorites"].includes(c)).map(c => <option key={c}>{c}</option>)}</select></label><label>NOTE <span className="optional">OPTIONAL</span><textarea rows="3" placeholder="Why do you want to remember this?" value={form.note} onChange={e => setForm({...form,note:e.target.value})}/></label><div className="modal-actions"><button type="button" className="cancel-btn" onClick={() => setModal(false)}>Cancel</button><button type="submit" className="save-btn"><Check size={16}/>{editing ? "Save changes" : "Save bookmark"}</button></div></form></motion.div></motion.div>}</AnimatePresence>
    <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}><Check size={16}/>{toast}</motion.div>}</AnimatePresence>
  </div>;
}

function BookmarkCard({ item, index, onEdit, onDelete, onFavorite, view }) {
  const [menu, setMenu] = useState(false);
  return <motion.article className="bookmark-card reveal-card" layout initial={{opacity:0,y:28}} whileInView={{opacity:1,y:0}} viewport={{once:true, amount:.16}} transition={{duration:.48, delay:(index%3)*.07, ease:[.22,1,.36,1]}} exit={{opacity:0,scale:.96,y:8}}>
    <div className="card-top"><div className="site-icon"><img src={getFavicon(item.url)} onError={e => {e.currentTarget.style.display="none";}}/><Globe2 size={19}/></div><div className="card-actions"><button className={`icon-btn favorite-btn ${item.favorite ? "is-favorite" : ""}`} onClick={() => onFavorite(item.id)} aria-label="Toggle favorite"><Star size={16} fill={item.favorite ? "currentColor" : "none"}/></button><div className="menu-wrap"><button className="icon-btn" onClick={() => setMenu(!menu)} aria-label="More options">···</button>{menu && <div className="card-menu"><button onClick={() => {onEdit(item);setMenu(false)}}><Pencil size={14}/> Edit</button><button className="delete-option" onClick={() => {onDelete(item.id);setMenu(false)}}><Trash2 size={14}/> Delete</button></div>}</div></div></div>
    <div className="card-body"><div className="category-label"><span/> {item.category}</div><h3>{item.title}</h3><p className="domain">{getDomain(item.url)}</p>{item.note && <p className="card-note">{item.note}</p>}</div>
    <div className="card-bottom"><span><Clock3 size={13}/>{item.added}</span><a href={item.url} target="_blank" rel="noreferrer" aria-label={`Open ${item.title}`}>Visit website <ArrowUpRight size={15}/></a></div>
  </motion.article>;
}

createRoot(document.getElementById("root")).render(<App/>);