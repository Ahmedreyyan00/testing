'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import Image from 'next/image';
import Link from 'next/link';

interface WatchHistoryItem {
  videoId: string;
  title: string;
  reward: number;
  date: string;
}

interface WatchData {
  lastPos: number;
  timer: NodeJS.Timeout | null;
  done: boolean;
  videoId: string;
  title: string;
}

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export default function Home() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState('home');
  const [accountAction, setAccountAction] = useState<string | null>(null);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [watchHistory, setWatchHistory] = useState<WatchHistoryItem[]>([]);
  const [filterDate, setFilterDate] = useState<string | null>(null);
  
  const players = useRef<{ [key: string]: any }>({});
  const watchData = useRef<{ [key: string]: WatchData }>({
    player1: { lastPos: 0, timer: null, done: false, videoId: 'CGhGAVH2GqY', title: 'Video No. 1: Full-stack Demo' },
    player2: { lastPos: 0, timer: null, done: false, videoId: 'vB0V3iCSzQw', title: 'Video No. 2: API Development' },
    player3: { lastPos: 0, timer: null, done: false, videoId: 'p83GhYgo7A0', title: 'Video No. 3: UI/UX Project' }
  });

  const REWARD_AMOUNT = 10;

  useEffect(() => {
    // Load watch history from API
    const loadWatchHistory = async () => {
      try {
        const response = await fetch('/api/watch-history');
        if (response.ok) {
          const data = await response.json();
          setWatchHistory(data);
        } else {
          // Fallback to localStorage if not authenticated
          const savedHistory = localStorage.getItem('watchHistory');
          if (savedHistory) {
            setWatchHistory(JSON.parse(savedHistory));
          }
        }
      } catch (error) {
        // Fallback to localStorage
        const savedHistory = localStorage.getItem('watchHistory');
        if (savedHistory) {
          setWatchHistory(JSON.parse(savedHistory));
        }
      }
    };

    loadWatchHistory();

    // Header scroll animation
    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      if (window.scrollY > 50) {
        if (window.scrollY > lastScrollY) {
          setHeaderHidden(true);
        } else {
          setHeaderHidden(false);
        }
      } else {
        setHeaderHidden(false);
      }
      lastScrollY = window.scrollY;
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Save watch history to localStorage
    localStorage.setItem('watchHistory', JSON.stringify(watchHistory));
  }, [watchHistory]);

  const onYouTubeIframeAPIReady = () => {
    if (!window.YT) return;

    ['player1', 'player2', 'player3'].forEach((key, index) => {
      const data = watchData.current[key];
      players.current[key] = new window.YT.Player(key, {
        videoId: data.videoId,
        playerVars: { modestbranding: 1, rel: 0, showinfo: 0, controls: 1 },
        events: {
          onStateChange: (e: any) => onPlayerStateChange(e, key)
        }
      });
    });
  };

  const onPlayerStateChange = (e: any, key: string) => {
    const info = watchData.current[key];
    const player = players.current[key];

    if (e.data === window.YT.PlayerState.PLAYING) {
      startTracking(key);
    } else if (e.data === window.YT.PlayerState.PAUSED || e.data === window.YT.PlayerState.BUFFERING) {
      stopTracking(key);
    } else if (e.data === window.YT.PlayerState.ENDED) {
      stopTracking(key);
      markWatched(key);
      player.loadVideoById({
        videoId: info.videoId,
        startSeconds: 0
      });
      player.pauseVideo();
    }
  };

  const startTracking = (key: string) => {
    const player = players.current[key];
    const info = watchData.current[key];
    if (info.timer) return;

    info.timer = setInterval(() => {
      const current = player.getCurrentTime();

      if (current - info.lastPos > 1.5) {
        player.seekTo(info.lastPos, true);
      } else {
        info.lastPos = current;
      }

      const duration = player.getDuration();
      if (!info.done && current >= duration - 1) {
        markWatched(key);
      }
    }, 1000);
  };

  const stopTracking = (key: string) => {
    const info = watchData.current[key];
    if (info.timer) {
      clearInterval(info.timer);
      info.timer = null;
    }
  };

  const markWatched = async (key: string) => {
    const info = watchData.current[key];
    if (info.done) return;

    info.done = true;

    const newHistoryItem: WatchHistoryItem = {
      videoId: info.videoId,
      title: info.title,
      reward: REWARD_AMOUNT,
      date: new Date().toISOString()
    };

    setWatchHistory(prev => [...prev, newHistoryItem]);
    
    // Save to backend API
    try {
      await fetch('/api/watch-history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoId: info.videoId,
          title: info.title,
          reward: REWARD_AMOUNT,
        }),
      });
    } catch (error) {
      console.error('Failed to save watch history:', error);
    }
    
    // Show tick (handled via CSS)
    const tickElement = document.getElementById('tick' + key.replace('player', ''));
    if (tickElement) {
      tickElement.style.display = 'flex';
      tickElement.style.justifyContent = 'center';
      tickElement.style.alignItems = 'center';
    }

    alert(`Video "${info.title}" successfully completed! You earned $${REWARD_AMOUNT}.`);
  };

  const switchTab = (target: string) => {
    setActiveSection(target);
    setAccountAction(null);
  };

  const handleAccountAction = (action: string) => {
    setActiveSection('account');
    setAccountAction(action);
  };

  const handleSignOut = async () => {
    if (confirm('Are you sure you want to sign out?')) {
      try {
        const response = await fetch('/api/auth/logout', {
          method: 'POST',
        });
        if (response.ok) {
          router.push('/auth');
        }
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toISOString().split('T')[0];
  };

  const renderWatchHistory = () => {
    let filteredHistory = watchHistory;
    let dailyVideoCount = 0;
    let dailyTotalAmount = 0;
    let totalAmount = 0;

    if (filterDate) {
      const dateToCheck = formatDate(filterDate);
      filteredHistory = watchHistory.filter(item => {
        const itemDate = formatDate(item.date);
        return itemDate === dateToCheck;
      });
      dailyVideoCount = filteredHistory.length;
      dailyTotalAmount = filteredHistory.reduce((sum, item) => sum + item.reward, 0);
    }

    let weeklyCount = 0;
    let monthlyCount = 0;
    const now = new Date();

    watchHistory.forEach(item => {
      const itemDate = new Date(item.date);
      totalAmount += item.reward;

      const oneWeekAgo = new Date(now);
      oneWeekAgo.setDate(now.getDate() - 7);
      if (itemDate >= oneWeekAgo) {
        weeklyCount++;
      }

      if (itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear()) {
        monthlyCount++;
      }
    });

    const listToDisplay = filterDate ? [...filteredHistory].reverse() : [...watchHistory].reverse();

    return (
      <div className="content-card">
        <h2>📊 Watch History & Earnings</h2>
        <div className="date-filter-bar">
          <label htmlFor="date-input">Check Daily History:</label>
          <input
            type="date"
            id="date-input"
            value={filterDate || ''}
            onChange={(e) => setFilterDate(e.target.value)}
          />
          <button onClick={() => setFilterDate(null)} style={{ background: '#5B7593' }}>
            Show All
          </button>
        </div>

        {filterDate ? (
          <div className="history-summary">
            <div className="history-stat" style={{ background: '#FFFFE0' }}>
              <h3>Videos on {formatDate(filterDate)}</h3>
              <p className="video-count">{dailyVideoCount}</p>
            </div>
            <div className="history-stat" style={{ background: '#D4EDDA' }}>
              <h3>Earned on {formatDate(filterDate)}</h3>
              <p>${dailyTotalAmount}</p>
            </div>
          </div>
        ) : (
          <div className="history-summary">
            <div className="history-stat">
              <h3>Total Earnings</h3>
              <p>${totalAmount}</p>
            </div>
            <div className="history-stat">
              <h3>Videos This Week</h3>
              <p className="video-count">{weeklyCount}</p>
            </div>
            <div className="history-stat">
              <h3>Videos This Month</h3>
              <p className="video-count">{monthlyCount}</p>
            </div>
            <div className="history-stat">
              <h3>Total Videos Watched</h3>
              <p className="video-count">{watchHistory.length}</p>
            </div>
          </div>
        )}

        <p style={{ textAlign: 'center' }}>
          <strong>Detailed list of watched videos:</strong>
        </p>
        <ul className="history-list">
          {listToDisplay.length > 0 ? (
            listToDisplay.map((item, index) => {
              const date = new Date(item.date).toLocaleString();
              return (
                <li key={index}>
                  <strong>{item.title}</strong>
                  <span>Watched on: {date.split(',')[0]} at {date.split(',')[1]}</span>
                  <span className="reward">+${item.reward}</span>
                </li>
              );
            })
          ) : (
            <li>No videos watched yet. Start watching under the "Services" tab!</li>
          )}
        </ul>
        <p style={{ marginTop: '20px', color: 'var(--reward-color)', maxWidth: 'none', textAlign: 'center' }}>
          *Note: Earnings are virtual (${REWARD_AMOUNT} per video) and reset on page reload.
        </p>
      </div>
    );
  };

  const renderAccountContent = () => {
    if (accountAction === 'history') {
      return renderWatchHistory();
    } else if (accountAction === 'profile') {
      return (
        <div className="content-card">
          <h2>👤 My Profile</h2>
          <p style={{ textAlign: 'center' }}>
            <strong>Name:</strong> Shahbaz
          </p>
          <p style={{ textAlign: 'center' }}>
            <strong>Email:</strong> shahbaz04462@gmail.com
          </p>
          <p style={{ textAlign: 'center' }}>
            This is where you would view and edit your profile details.
          </p>
          <br />
          <p style={{ color: 'var(--accent-color)', maxWidth: 'none', textAlign: 'center' }}>
            *Note: This is a placeholder section. Real functionality requires a server.
          </p>
        </div>
      );
    } else if (accountAction === 'password') {
      return (
        <div className="content-card">
          <h2>🔑 Change Password</h2>
          <p style={{ textAlign: 'center' }}>
            A form to securely update your password would appear here.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert('Password change initiated (not functional)');
            }}
          >
            <input type="password" placeholder="Current Password" required />
            <input type="password" placeholder="New Password" required />
            <button type="submit" className="account-button">Update Password</button>
          </form>
        </div>
      );
    } else if (accountAction === 'signout') {
      return (
        <div className="content-card">
          <h2>🚪 Signing Out...</h2>
          <p style={{ textAlign: 'center' }}>Are you sure you want to sign out?</p>
          <button onClick={handleSignOut} className="account-button signout-button">
            Confirm Sign Out
          </button>
          <p style={{ marginTop: '20px', color: '#FF0000', maxWidth: 'none', textAlign: 'center' }}>
            *Note: This is a client-side alert. Real sign-out requires a server session to be destroyed.
          </p>
        </div>
      );
    } else {
      return (
        <div className="content-card">
          <h2>⚙ Account Management</h2>
          <p>Select an option from the right sidebar to manage your account.</p>
        </div>
      );
    }
  };

  useEffect(() => {
    window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;
  }, []);

  return (
    <>
      <Script
        src="https://www.youtube.com/iframe_api"
        strategy="lazyOnload"
        onLoad={() => {
          if (window.YT && window.YT.Player) {
            onYouTubeIframeAPIReady();
          }
        }}
      />
      <div className="sidebar">
        <h2>Capped Coder</h2>
        <a
          className={`tab-link ${activeSection === 'home' ? 'active' : ''}`}
          onClick={() => switchTab('home')}
        >
          <span>🏠 Home</span>
        </a>
        <a
          className={`tab-link ${activeSection === 'about' ? 'active' : ''}`}
          onClick={() => switchTab('about')}
        >
          <span>👤 About Me</span>
        </a>
        <a
          className={`tab-link ${activeSection === 'services' ? 'active' : ''}`}
          onClick={() => switchTab('services')}
        >
          <span>💼 Services</span>
        </a>
        <a
          className={`tab-link ${activeSection === 'contact' ? 'active' : ''}`}
          onClick={() => switchTab('contact')}
        >
          <span>📧 Contact Us</span>
        </a>
      </div>

      <div className="rightbar">
        <h2>⚙ Account</h2>
        <a
          className={`tab-link-right ${accountAction === 'profile' ? 'active' : ''}`}
          onClick={() => handleAccountAction('profile')}
        >
          <span>👤 Profile</span>
        </a>
        <a
          className={`tab-link-right ${accountAction === 'history' ? 'active' : ''}`}
          onClick={() => handleAccountAction('history')}
        >
          <span>📊 Watch History</span>
        </a>
        <a
          className={`tab-link-right ${accountAction === 'password' ? 'active' : ''}`}
          onClick={() => handleAccountAction('password')}
        >
          <span>🔑 Change Password</span>
        </a>
        <a
          className={`tab-link-right ${accountAction === 'signout' ? 'active' : ''}`}
          onClick={() => handleAccountAction('signout')}
        >
          <span>🚪 Sign Out</span>
        </a>
      </div>

      <div className="main">
        <header id="main-header" className={headerHidden ? 'header-hidden' : ''}>
          <Image
            src="https://i.postimg.cc/nVSL7wbL/Capped-Coder-Logo.jpg"
            alt="Capped Coder Logo"
            width={55}
            height={55}
            style={{ borderRadius: '50%', objectFit: 'cover' }}
          />
          <h1>CAPPED CODER</h1>
        </header>

        {activeSection === 'home' && (
          <section id="home" className="active-section">
            <div className="content-card">
              <h2>🏠 Welcome to Capped Coder</h2>
              <p style={{ textAlign: 'center' }}>
                Welcome to <strong>Capped Coder</strong> — the digital home of creativity and code.
                I'm <strong>Shahbaz</strong>, a passionate Software Engineer dedicated to designing elegant, powerful,
                and scalable digital solutions.
                Whether it's crafting a personal brand website, developing a business platform, or optimizing backend
                systems, I bring ideas to life with precision.
              </p>
            </div>

            <div className="content-card">
              <h2>🚀 My Expertise</h2>
              <p style={{ textAlign: 'center' }}>
                <strong style={{ color: 'var(--accent-color)' }}>✅ Full-stack Web Development</strong> (React, Node.js, Express)<br />
                <strong style={{ color: 'var(--accent-color)' }}>✅ RESTful APIs</strong> and Database Integration (MySQL, MongoDB)<br />
                <strong style={{ color: 'var(--accent-color)' }}>✅ Responsive Front-End UI/UX Design</strong><br />
                <strong style={{ color: 'var(--accent-color)' }}>✅ Automation Tools</strong> & Custom Dashboards<br />
                <strong style={{ color: 'var(--accent-color)' }}>✅ Performance Optimization</strong> & SEO Enhancement<br />
                <strong style={{ color: 'var(--accent-color)' }}>✅ Cloud Deployment</strong> & Continuous Maintenance
              </p>
              <p style={{ textAlign: 'center' }}>
                My philosophy is simple — build systems that only work but inspire.
                Explore my services and projects to see how I transform ideas into digital excellence.
              </p>
            </div>
          </section>
        )}

        {activeSection === 'about' && (
          <section id="about" className="active-section">
            <div className="content-card">
              <h2>👤 About Me</h2>
              <p>
                Hello! I'm <strong>Shahbaz</strong> — a Software Engineer from Islamia University of Bahawalpur,
                currently in my 5th semester.
                My expertise lies in developing clean, efficient, and modern web solutions that combine performance with
                creativity.
                <br /><br />
                I'm deeply interested in <strong>algorithms, backend systems, and web architecture</strong>.
                I focus on writing code that's scalable, secure, and easy to maintain — because great systems start with
                great logic.
                <br /><br />
                Apart from coding, I enjoy exploring design principles, improving user experiences, and continuously
                learning new technologies.
                My mission is to contribute to meaningful software that impacts people's daily lives while maintaining
                top-notch engineering standards.
              </p>
            </div>
          </section>
        )}

        {activeSection === 'services' && (
          <section id="services" className="active-section">
            <h2>💼 Services & Projects</h2>
            <p style={{ textAlign: 'center' }}>
              I develop professional and interactive websites that help brands and businesses grow online.
              Below are demo videos showcasing some of my recent development work.
            </p>

            <div className="video-showcase">
              <div className="video-group">
                <h2 style={{ fontSize: '20px', color: 'var(--accent-color)', textAlign: 'center', marginBottom: '15px' }}>
                  🎬 Video No. 1
                </h2>
                <div className="video-container" id="video1-container">
                  <div id="player1"></div>
                  <div className="tick" id="tick1">✔</div>
                </div>
              </div>

              <div className="video-group">
                <h2 style={{ fontSize: '20px', color: 'var(--accent-color)', textAlign: 'center', marginBottom: '15px' }}>
                  🎬 Video No. 2
                </h2>
                <div className="video-container" id="video2-container">
                  <div id="player2"></div>
                  <div className="tick" id="tick2">✔</div>
                </div>
              </div>

              <div className="video-group">
                <h2 style={{ fontSize: '20px', color: 'var(--accent-color)', textAlign: 'center', marginBottom: '15px' }}>
                  🎬 Video No. 3
                </h2>
                <div className="video-container" id="player3-container">
                  <div id="player3"></div>
                  <div className="tick" id="tick3">✔</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeSection === 'contact' && (
          <section id="contact" className="active-section">
            <div className="content-card">
              <h2>📧 Contact Me</h2>
              <p style={{ textAlign: 'center' }}>
                Have a project in mind or want to collaborate?
                I'd love to hear from you. Let's create something exceptional together!
              </p>
              <p style={{ textAlign: 'center', color: '#333333' }}>
                <strong>Email:</strong>{' '}
                <a href="mailto:shahbaz04462@gmail.com" style={{ color: 'var(--accent-color)', textDecoration: 'none', fontWeight: 700 }}>
                  shahbaz04462@gmail.com
                </a>
              </p>
              <p style={{ textAlign: 'center', color: '#333333' }}>
                <strong>Phone:</strong> 0305-8804309
              </p>
            </div>
          </section>
        )}

        {activeSection === 'account' && (
          <section id="account" className="active-section">
            {renderAccountContent()}
          </section>
        )}

        <footer>
          © 2025 Capped Coder | Built with <span>❤</span> by Engr. Muhammad Shahbaz
        </footer>
      </div>
    </>
  );
}
