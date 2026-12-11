import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  where
} from 'firebase/firestore';
import { db } from './firebase';
import { members, stateThemes } from './data/members';
import {
  Cake,
  Share2,
  ArrowLeft,
  Send,
  Sparkles,
  Heart,
  AlertCircle,
  CheckCircle,
  CalendarDays,
  Gift,
  ArrowUpRight,
  Users,
  Clock3,
  Smile,
  Star
} from 'lucide-react';

// --- DATE HELPERS ---
const calculateNextBirthday = (birthdayStr) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const birthday = new Date(birthdayStr + ' ' + today.getFullYear());
  if (birthday < today) birthday.setFullYear(today.getFullYear() + 1);

  return Math.ceil((birthday - today) / (1000 * 60 * 60 * 24));
};

const formatIST = (timestamp) => {
  if (!timestamp) return 'Just now';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(date);
};

const scrollToSection = (sectionId) => {
  const section = document.getElementById(sectionId);
  if (section) {
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const stateVibes = {
  MH: { emoji: '🥁', label: 'Maharashtra', vibe: 'Dhol & colour' },
  MG: { emoji: '☁️', label: 'Meghalaya', vibe: 'Clouds & green hills' },
  UP: { emoji: '🏛️', label: 'Uttar Pradesh', vibe: 'Heritage & stories' },
  RJ: { emoji: '☀️', label: 'Rajasthan', vibe: 'Desert sunshine' },
  BR: { emoji: '🌼', label: 'Bihar', vibe: 'Folk-art warmth' },
  UK: { emoji: '🏔️', label: 'Uttarakhand', vibe: 'Mountain air' },
  OD: { emoji: '🪷', label: 'Odisha', vibe: 'Temple & coast' },
  AP: { emoji: '🌊', label: 'Andhra Pradesh', vibe: 'Coastal breeze' },
  HP: { emoji: '❄️', label: 'Himachal Pradesh', vibe: 'Snowy peaks' },
  default: { emoji: '✨', label: 'A little mystery', vibe: 'A vibe of their own' }
};

// --- SHARED COMPONENTS ---
const Brand = () => (
  <Link to="/" className="brand" aria-label="The Birthday Circle home">
    <span className="brand-mark"><Cake size={21} strokeWidth={2.4} /></span>
    <span className="brand-name">the birthday <strong>circle</strong></span>
  </Link>
);

const PillLink = ({ to, children, tone = 'white', className = '' }) => (
  <Link to={to} className={'pill-button pill-' + tone + ' ' + className}>
    {children}
  </Link>
);

const ProfileCard = ({ member, daysLeft }) => {
  const navigate = useNavigate();
  const theme = stateThemes[member.state] || stateThemes.default;
  const stateVibe = stateVibes[member.state] || stateVibes.default;
  const isToday = daysLeft === 0;

  return (
    <button
      type="button"
      onClick={() => navigate('/person/' + member.id)}
      className={'member-card state-card state-' + (member.state || 'default')}
      aria-label={'Open ' + member.name + "'s birthday page"}
    >
      <div className="member-card-top">
        <div className={'member-avatar ' + theme}>
          {member.name.substring(0, 2).toUpperCase()}
        </div>
        <span className={'days-pill' + (isToday ? ' days-pill-today' : '')}>
          {isToday ? <><Sparkles size={13} /> Today!</> : <><Clock3 size={13} /> {daysLeft} days left</>}
        </span>
      </div>

      <div className="member-card-copy">
        <div className="member-name-row">
          <h3>{member.name}</h3>
          <span className="member-name-spark" aria-hidden="true">✦</span>
        </div>
        <p className="member-location">
          <Cake size={14} />
          {member.birthday}
        </p>
        <div className="member-state-row" title={stateVibe.vibe}>
          <span className="member-state-emoji" aria-hidden="true">{stateVibe.emoji}</span>
          <span className="member-state-name">{stateVibe.label}</span>
          <span className="member-state-vibe">{stateVibe.vibe}</span>
        </div>
      </div>

      <div className="member-card-bottom">
        <span className="member-card-prompt">{isToday ? 'Send some birthday love' : 'Visit birthday page'}</span>
        <span className="member-card-arrow"><ArrowUpRight size={17} /></span>
      </div>
    </button>
  );
};

// --- HOME PAGE ---
const Home = () => {
  const membersWithCountdowns = members
    .map((member) => ({
      ...member,
      daysLeft: calculateNextBirthday(member.birthday)
    }))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const nextThree = membersWithCountdowns.slice(0, 3);

  return (
    <main className="app-background">
      <div className="home-layout">
        <nav className="site-nav" aria-label="Main navigation">
          <Brand />
          <div className="nav-actions">
            <button type="button" onClick={() => scrollToSection('upcoming')} className="pill-button pill-blue"><Sparkles size={15} /> Coming up</button>
            <button type="button" onClick={() => scrollToSection('friends')} className="pill-button pill-white"><Users size={15} /> Our circle</button>
          </div>
        </nav>

        <section className="hero-panel">
          <div className="hero-copy">
            <div className="hero-eyebrow"><span className="eyebrow-dot" /> A little corner for a lot of love</div>
            <h1>Make every birthday <span className="hero-highlight">feel like a big deal.</span></h1>
            <p className="hero-description">
              Fourteen friends, a thousand memories, and one happy place to make sure nobody's special day slips by.
            </p>
            <div className="hero-actions">
              <button type="button" onClick={() => scrollToSection('upcoming')} className="pill-button pill-cream">Find the next birthday <ArrowUpRight size={16} /></button>
              <button type="button" onClick={() => scrollToSection('friends')} className="hero-text-link">Meet the whole gang <span>→</span></button>
            </div>
            <div className="hero-footnote"><Heart size={14} fill="currentColor" /> Made for your favourite people.</div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <span className="party-spark party-spark-one">✦</span>
            <span className="party-spark party-spark-two">✳</span>
            <span className="party-spark party-spark-three">✧</span>
            <div className="balloons-cloud">
              <span className="balloon balloon-coral"><i /></span>
              <span className="balloon balloon-blue"><i /></span>
              <span className="balloon balloon-yellow"><i /></span>
              <span className="balloon balloon-mint"><i /></span>
              <span className="balloon balloon-lavender"><i /></span>
              <span className="balloon balloon-pink"><i /></span>
            </div>
            <div className="birthday-doodle birthday-gift"><Gift size={29} /></div>
            <div className="birthday-doodle birthday-cake"><Cake size={31} /></div>
            <span className="balloon-greeting">HAPPY<br />BIRTHDAY!</span>
          </div>
        </section>

        <div className="little-stats" aria-label="About the birthday circle">
          <div className="little-stat">
            <span className="stat-icon stat-coral"><Users size={17} /></span>
            <span><strong>14</strong><small>lovely humans</small></span>
          </div>
          <div className="little-stat">
            <span className="stat-icon stat-yellow"><Cake size={17} /></span>
            <span><strong>12</strong><small>months to celebrate</small></span>
          </div>
          <div className="little-stat">
            <span className="stat-icon stat-blue"><Heart size={17} /></span>
            <span><strong>∞</strong><small>reasons to show love</small></span>
          </div>
        </div>

        <section id="upcoming" className="content-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker"><Sparkles size={14} /> THE NEXT LITTLE CELEBRATIONS</span>
              <h2>Who's up next?</h2>
              <p>Get your birthday wishes ready. Someone's day is around the corner!</p>
            </div>
            <button type="button" onClick={() => scrollToSection('friends')} className="section-link">See everyone <ArrowUpRight size={16} /></button>
          </div>
          <div className="member-grid upcoming-grid">
            {nextThree.map((member) => (
              <ProfileCard key={member.id} member={member} daysLeft={member.daysLeft} />
            ))}
          </div>
        </section>

        <section id="friends" className="content-section friends-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker"><Heart size={14} /> OUR FAVOURITE PEOPLE</span>
              <h2>The whole circle</h2>
              <p>Pick a friend, pop into their page, and leave a little birthday love.</p>
            </div>
            <span className="friend-count">{membersWithCountdowns.length} friends <Smile size={15} /></span>
          </div>
          <div className="member-grid">
            {membersWithCountdowns.map((member) => (
              <ProfileCard key={member.id} member={member} daysLeft={member.daysLeft} />
            ))}
          </div>
        </section>

        <footer className="site-footer">
          <Brand />
          <p>Little wishes. Big feelings. Always worth celebrating. <span>♥</span></p>
        </footer>
      </div>
    </main>
  );
};

// --- INDIVIDUAL BIRTHDAY PAGE ---
const BirthdayPage = () => {
  const { id } = useParams();
  const member = members.find((person) => person.id === id);
  const [wishes, setWishes] = useState([]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const theme = stateThemes[member?.state] || stateThemes.default;

  useEffect(() => {
    if (!member) return undefined;

    const wishesQuery = query(
      collection(db, 'wishes'),
      where('recipientId', '==', member.id),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(wishesQuery, (snapshot) => {
      const wishData = snapshot.docs.map((wishDoc) => ({
        id: wishDoc.id,
        ...wishDoc.data()
      }));
      setWishes(wishData);
    }, (listenerError) => {
      console.error('Firestore listener error:', listenerError);
      setError('Failed to load wishes. Please check your connection.');
    });

    return () => unsubscribe();
  }, [member]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: member.name + "'s Birthday Page",
          text: 'Leave a birthday wish for ' + member.name + ' on The Birthday Circle!',
          url
        });
      } catch (shareError) {
        // The visitor may have cancelled the native share sheet.
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        alert('Link copied to clipboard!');
      } catch (clipboardError) {
        alert('Unable to copy the link. You can copy this URL: ' + url);
      }
    }
  };

  const submitWish = async (event) => {
    event.preventDefault();
    if (!message.trim() || !member) return;

    setIsSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      await addDoc(collection(db, 'wishes'), {
        recipientId: member.id,
        senderName: name.trim() || 'Someone special',
        message: message.trim(),
        createdAt: serverTimestamp()
      });
      setMessage('');
      setName('');
      setSuccess(true);
      window.setTimeout(() => setSuccess(false), 4000);
    } catch (submitError) {
      console.error('Error adding birthday wish:', submitError);
      setError('Failed to send your wish. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!member) {
    return (
      <main className="app-background not-found-page">
        <div className="not-found-card">
          <span className="not-found-icon"><Cake size={30} /></span>
          <h1>Oops, no birthday here!</h1>
          <p>That person isn't in our circle just yet.</p>
          <PillLink to="/" tone="blue"><ArrowLeft size={16} /> Back to the circle</PillLink>
        </div>
      </main>
    );
  }

  return (
    <main className="app-background birthday-page">
      <div className="birthday-layout">
        <nav className="page-nav" aria-label="Birthday page navigation">
          <PillLink to="/" tone="white"><ArrowLeft size={16} /> All birthdays</PillLink>
          <Brand />
          <button type="button" onClick={handleShare} className="pill-button pill-blue">
            <Share2 size={15} /> Share page
          </button>
        </nav>

        <header className="profile-hero">
          <span className="profile-confetti profile-confetti-left">✦</span>
          <span className="profile-confetti profile-confetti-right">✳</span>
          <div className={'profile-avatar ' + theme}>{member.name.substring(0, 2).toUpperCase()}</div>
          <span className="profile-overline"><Sparkles size={14} /> TODAY IS A LITTLE MORE SPECIAL</span>
          <h1>{member.name}'s <span>birthday corner</span></h1>
          <p className="profile-birthday"><CalendarDays size={17} /> {member.birthday}</p>
          <div className="profile-welcome"><Gift size={16} /> A page full of good wishes, just for you.</div>
        </header>

        <section className="wish-form-card">
          <div className="form-heading">
            <span className="form-icon"><Heart size={20} fill="currentColor" /></span>
            <div>
              <span className="section-kicker">SEND A LITTLE HAPPINESS</span>
              <h2>Leave a birthday wish</h2>
              <p>Make {member.name}'s day with a few kind words.</p>
            </div>
          </div>

          {error && (
            <div className="notice notice-error" role="alert">
              <AlertCircle size={19} /> {error}
            </div>
          )}
          {success && (
            <div className="notice notice-success" role="status">
              <CheckCircle size={19} /> Your wish has joined the birthday wall!
            </div>
          )}

          <form onSubmit={submitWish} className="wish-form">
            <div className="form-field">
              <label htmlFor="sender-name">Your name <span>(optional)</span></label>
              <input
                id="sender-name"
                type="text"
                maxLength={50}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Someone special"
              />
            </div>
            <div className="form-field">
              <label htmlFor="birthday-message">
                Your message <span className="character-count">{message.length}/500</span>
              </label>
              <textarea
                id="birthday-message"
                required
                maxLength={500}
                rows={4}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={'Happy Birthday ' + member.name + '! Hope this year brings you...'}
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting || !message.trim()}
              className="pill-button pill-coral send-wish-button"
            >
              {isSubmitting ? 'Sending your wish...' : <><Send size={17} /> Send birthday love</>}
            </button>
          </form>
        </section>

        <section className="birthday-wall-section">
          <div className="wall-heading">
            <div>
              <span className="section-kicker"><Star size={14} /> NOTES FROM YOUR PEOPLE</span>
              <h2>The birthday wall</h2>
              <p>Every message is a little reminder that you're loved.</p>
            </div>
            <span className="wish-count">{wishes.length} {wishes.length === 1 ? 'wish' : 'wishes'}</span>
          </div>

          {wishes.length === 0 ? (
            <div className="empty-wall">
              <span className="empty-wall-icon"><Heart size={27} /></span>
              <h3>The wall is waiting for a little love.</h3>
              <p>Be the first to leave {member.name} a birthday wish!</p>
            </div>
          ) : (
            <div className="wish-list">
              {wishes.map((wish, index) => (
                <article key={wish.id} className={'wish-card wish-card-' + (index % 4)}>
                  <span className="wish-quote-mark">“</span>
                  <p className="wish-message">{wish.message}</p>
                  <div className="wish-card-footer">
                    <span className="wish-sender"><Heart size={13} fill="currentColor" /> {wish.senderName}</span>
                    <time className="wish-time">{formatIST(wish.createdAt)}</time>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="site-footer birthday-footer">
          <Brand />
          <p>Sending birthday love, one message at a time. <span>♥</span></p>
        </footer>
      </div>
    </main>
  );
};

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/person/:id" element={<BirthdayPage />} />
      </Routes>
    </HashRouter>
  );
}
