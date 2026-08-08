import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  Feather,
  Flame,
  LayoutGrid,
  Menu,
  PenLine,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type JournalEntry = {
  id: string;
  title: string;
  content: string;
  mood: string;
  prompt: string;
  created_at: string;
  updated_at: string;
};

type Mood = { label: string; color: string; tint: string };

const moods: Mood[] = [
  { label: 'Calm', color: '#2B7A78', tint: '#E3F1EE' },
  { label: 'Hopeful', color: '#B57B17', tint: '#FFF3D6' },
  { label: 'Thoughtful', color: '#52657A', tint: '#E9EEF3' },
  { label: 'Proud', color: '#C65B42', tint: '#FBE9E4' },
  { label: 'Heavy', color: '#6F637A', tint: '#EEEAF0' },
];

const prompts = [
  'What felt gentle today?',
  'What small win are you carrying?',
  'What are you making room for?',
  'What would your future self thank you for?',
];

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(date));

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

function App() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeView, setActiveView] = useState<'home' | 'archive'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState(prompts[0]);
  const [selectedMood, setSelectedMood] = useState('Thoughtful');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const loadEntries = async () => {
    setLoading(true);
    const { data, error: fetchError } = await supabase
      .from('journal_entries')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError('Your entries could not be loaded right now.');
    } else {
      setEntries((data ?? []) as JournalEntry[]);
      setError('');
    }
    setLoading(false);
  };

  useEffect(() => {
    void loadEntries();
  }, []);

  const filteredEntries = useMemo(
    () => entries.filter((entry) => `${entry.title} ${entry.content} ${entry.mood}`.toLowerCase().includes(searchTerm.toLowerCase())),
    [entries, searchTerm],
  );

  const saveEntry = async () => {
    if (!content.trim()) return;
    setSaving(true);
    setError('');
    const { data, error: insertError } = await supabase
      .from('journal_entries')
      .insert({ title: title.trim(), content: content.trim(), mood: selectedMood, prompt: selectedPrompt })
      .select()
      .maybeSingle();

    if (insertError || !data) {
      setError('We could not save that entry. Please try again.');
    } else {
      setEntries((current) => [data as JournalEntry, ...current]);
      setTitle('');
      setContent('');
      setIsWriting(false);
    }
    setSaving(false);
  };

  const deleteEntry = async (id: string) => {
    const { error: deleteError } = await supabase.from('journal_entries').delete().eq('id', id);
    if (deleteError) {
      setError('That entry could not be removed.');
      return;
    }
    setEntries((current) => current.filter((entry) => entry.id !== id));
  };

  const openWriter = (prompt = prompts[Math.floor(Math.random() * prompts.length)]) => {
    setSelectedPrompt(prompt);
    setIsWriting(true);
    setActiveView('home');
    setMobileMenuOpen(false);
    window.setTimeout(() => document.getElementById('journal-content')?.focus(), 50);
  };

  const navItems = [
    { label: 'Today', icon: LayoutGrid, view: 'home' as const },
    { label: 'Archive', icon: Archive, view: 'archive' as const },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <img src="/assets/profile.png" alt="Journiary" className="brand-logo" />
          <span className="brand-caption">a little space for you</span>
        </div>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.label} className={`nav-item ${activeView === item.view ? 'nav-item-active' : ''}`} onClick={() => { setActiveView(item.view); setMobileMenuOpen(false); }}>
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
                {item.view === 'archive' && <span className="nav-count">{entries.length}</span>}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="streak-card">
            <div className="streak-icon"><Flame size={18} /></div>
            <div><strong>3 day streak</strong><span>Keep the moment going</span></div>
          </div>
          <div className="sidebar-note"><Sparkles size={15} /><span>Your thoughts are worth keeping.</span></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu-button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Toggle menu"><Menu size={21} /></button>
          <div className="date-label"><Clock3 size={15} /> {new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</div>
          <div className="topbar-actions"><button className="icon-button" aria-label="Search" onClick={() => setActiveView('archive')}><Search size={18} /></button><div className="profile-avatar"><img src="/assets/profile.png" alt="" /></div></div>
        </header>

        {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss"><X size={15} /></button></div>}

        {activeView === 'home' ? (
          <div className="page-wrap">
            <section className="welcome-row">
              <div><p className="eyebrow">YOUR DAILY PAUSE</p><h1>{getGreeting()}, <em>friend.</em></h1><p className="welcome-copy">A few quiet minutes can change the shape of a whole day.</p></div>
              <div className="entry-count"><span>{entries.length}</span><small>moments kept</small></div>
            </section>

            <section className="prompt-card">
              <div className="prompt-mark"><Sparkles size={19} /></div>
              <div className="prompt-copy"><span>Today's gentle prompt</span><h2>{selectedPrompt}</h2><p>No right answer. Just what is true for you right now.</p></div>
              <button className="shuffle-button" onClick={() => setSelectedPrompt(prompts[(prompts.indexOf(selectedPrompt) + 1) % prompts.length])}><ArrowUpRight size={18} /> Another prompt</button>
            </section>

            {!isWriting ? (
              <button className="start-writing" onClick={() => openWriter()}><span className="write-icon"><PenLine size={20} /></span><span><strong>How are you, really?</strong><small>Start a new entry</small></span><ChevronRight className="start-arrow" size={21} /></button>
            ) : (
              <section className="writer-card">
                <div className="writer-header"><div><span className="eyebrow">NEW ENTRY</span><h2>{selectedPrompt}</h2></div><button className="close-writer" onClick={() => setIsWriting(false)} aria-label="Close writer"><X size={19} /></button></div>
                <input className="title-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give this moment a name (optional)" />
                <textarea id="journal-content" className="content-input" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Let the words arrive..." rows={6} />
                <div className="writer-footer"><div className="mood-picker"><span>I'm feeling</span>{moods.map((mood) => <button key={mood.label} className={`mood-chip ${selectedMood === mood.label ? 'mood-selected' : ''}`} style={{ '--mood-color': mood.color, '--mood-tint': mood.tint } as React.CSSProperties} onClick={() => setSelectedMood(mood.label)}>{selectedMood === mood.label && <Check size={13} />}{mood.label}</button>)}</div><button className="save-button" disabled={!content.trim() || saving} onClick={() => void saveEntry()}>{saving ? 'Saving...' : 'Keep this moment'} <ArrowUpRight size={17} /></button></div>
              </section>
            )}

            <section className="recent-section"><div className="section-heading"><div><span className="eyebrow">YOUR RECENT MOMENTS</span><h2>Little notes to come back to</h2></div><button className="text-button" onClick={() => setActiveView('archive')}>View archive <ArrowUpRight size={15} /></button></div>
              <div className="entry-grid">{loading ? <div className="empty-state">Loading your moments...</div> : entries.slice(0, 3).map((entry) => <EntryCard key={entry.id} entry={entry} onDelete={deleteEntry} />)}</div>
              {!loading && entries.length === 0 && <div className="empty-state"><BookOpen size={27} /><strong>Your first page is waiting.</strong><span>Write down whatever is on your mind.</span></div>}
            </section>
          </div>
        ) : (
          <div className="page-wrap archive-page"><section className="archive-heading"><div><p className="eyebrow">YOUR PRIVATE COLLECTION</p><h1>Every thought <em>matters.</em></h1><p className="welcome-copy">A soft place to revisit the moments you chose to keep.</p></div><button className="primary-button" onClick={() => openWriter()}><Plus size={18} /> New entry</button></section><div className="archive-toolbar"><div className="search-box"><Search size={17} /><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search your entries" /></div><span>{filteredEntries.length} {filteredEntries.length === 1 ? 'moment' : 'moments'}</span></div><div className="archive-list">{filteredEntries.map((entry) => <EntryCard key={entry.id} entry={entry} onDelete={deleteEntry} expanded />)}{!loading && filteredEntries.length === 0 && <div className="empty-state"><BookOpen size={27} /><strong>No moments found.</strong><span>Try another search or write something new.</span></div>}</div></div>
        )}
        <footer className="site-footer"><Feather size={15} /> Made for the in-between moments.</footer>
      </main>
    </div>
  );
}

function EntryCard({ entry, onDelete, expanded = false }: { entry: JournalEntry; onDelete: (id: string) => Promise<void>; expanded?: boolean }) {
  const mood = moods.find((item) => item.label === entry.mood) ?? moods[2];
  return <article className={`entry-card ${expanded ? 'entry-card-expanded' : ''}`}><div className="entry-card-top"><span className="mood-dot" style={{ background: mood.color }} /> <span className="mood-label" style={{ color: mood.color }}>{entry.mood}</span><span className="entry-date">{formatDate(entry.created_at)}</span><button className="delete-button" onClick={() => void onDelete(entry.id)} aria-label="Delete entry"><Trash2 size={15} /></button></div>{entry.title && <h3>{entry.title}</h3>}<p>{entry.content}</p>{entry.prompt && <div className="entry-prompt"><Sparkles size={13} /> {entry.prompt}</div>}</article>;
}

export default App;
