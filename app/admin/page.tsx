'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface AdminSettings {
  [key: number]: {
    videoId: string;
    price: string;
  };
}

export default function AdminDashboard() {
  const router = useRouter();
  const [adminSettings, setAdminSettings] = useState<AdminSettings>({
    1: { videoId: 'CGhGAVH2GqY', price: '$500 USD' },
    2: { videoId: 'vB0V3iCSzQw', price: '80,000 RS' },
    3: { videoId: 'p83GhYgo7A0', price: 'Custom Quote' }
  });

  const [stats, setStats] = useState({
    totalWatchedVideos: 5,
    totalEstimatedPrice: '$1000 USD + 160,000 RS'
  });

  useEffect(() => {
    // Check if user is authenticated as admin
    // In a real app, you'd check the JWT token
    // For now, we'll load stats from API
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await fetch('/api/admin/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const updateServiceData = async (serviceNum: number) => {
    const newVideoId = (document.getElementById(`admin-video-id-${serviceNum}`) as HTMLInputElement)?.value;
    const newPrice = (document.getElementById(`admin-price-${serviceNum}`) as HTMLInputElement)?.value;

    if (!newVideoId || !newPrice) {
      alert('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('/api/admin/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceNum,
          videoId: newVideoId,
          price: newPrice,
        }),
      });

      if (response.ok) {
        setAdminSettings(prev => ({
          ...prev,
          [serviceNum]: { videoId: newVideoId, price: newPrice }
        }));
        alert(
          `Service ${serviceNum} settings updated successfully!\n` +
          `New Price: ${newPrice}\n` +
          `New Video ID: ${newVideoId}`
        );
      } else {
        alert('Failed to update service settings');
      }
    } catch (error) {
      console.error('Update error:', error);
      alert('An error occurred while updating settings');
    }
  };

  return (
    <div className="admin-body">
      <header className="admin-header">
        <h1>👑 Capped Coder - Admin Dashboard</h1>
      </header>

      <div className="dashboard-container">
        <div className="admin-form">
          <h3>📊 Overall Metrics & Revenue Projection</h3>

          <div className="stats-grid">
            <div className="stat-box total-videos">
              <strong>Total Watched Videos (Green Tick)</strong>
              <span id="total-watched-videos">{stats.totalWatchedVideos}</span>
            </div>
            <div className="stat-box">
              <strong>Estimated Total Revenue</strong>
              <span id="total-watched-price">{stats.totalEstimatedPrice}</span>
            </div>
            <div className="stat-box">
              <strong>Value (This Month)</strong>
              <span>$0 USD</span>
            </div>
            <div className="stat-box">
              <strong>Value (This Year)</strong>
              <span>$0 USD</span>
            </div>
          </div>

          <p style={{ color: '#fca5a5', textAlign: 'center' }}>
            *Daily, Weekly, Monthly, Yearly calculations require storing timestamped data in a backend database.
          </p>
        </div>

        <div className="admin-form">
          <h3>🛠 Service & Price Management</h3>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '250px', background: '#0f172a', padding: '20px', borderRadius: '8px' }}>
              <h4>Service 1: E-commerce Website</h4>
              <div className="input-group">
                <label htmlFor="admin-video-id-1">YouTube Video ID</label>
                <input
                  type="text"
                  id="admin-video-id-1"
                  defaultValue={adminSettings[1].videoId}
                  placeholder="New YouTube ID"
                />
              </div>
              <div className="input-group">
                <label htmlFor="admin-price-1">Price / Reward (e.g., $500 USD)</label>
                <input
                  type="text"
                  id="admin-price-1"
                  defaultValue={adminSettings[1].price}
                  placeholder="Price (e.g., $500)"
                />
              </div>
              <button onClick={() => updateServiceData(1)}>Update Service 1</button>
            </div>

            <div style={{ flex: 1, minWidth: '250px', background: '#0f172a', padding: '20px', borderRadius: '8px' }}>
              <h4>Service 2: Custom Dashboard</h4>
              <div className="input-group">
                <label htmlFor="admin-video-id-2">YouTube Video ID</label>
                <input
                  type="text"
                  id="admin-video-id-2"
                  defaultValue={adminSettings[2].videoId}
                  placeholder="New YouTube ID"
                />
              </div>
              <div className="input-group">
                <label htmlFor="admin-price-2">Price / Reward (e.g., 80,000 RS)</label>
                <input
                  type="text"
                  id="admin-price-2"
                  defaultValue={adminSettings[2].price}
                  placeholder="Price (e.g., 80,000 RS)"
                />
              </div>
              <button onClick={() => updateServiceData(2)}>Update Service 2</button>
            </div>

            <div style={{ flex: 1, minWidth: '250px', background: '#0f172a', padding: '20px', borderRadius: '8px' }}>
              <h4>Service 3: REST API Development</h4>
              <div className="input-group">
                <label htmlFor="admin-video-id-3">YouTube Video ID</label>
                <input
                  type="text"
                  id="admin-video-id-3"
                  defaultValue={adminSettings[3].videoId}
                  placeholder="New YouTube ID"
                />
              </div>
              <div className="input-group">
                <label htmlFor="admin-price-3">Price / Reward (e.g., Custom Quote)</label>
                <input
                  type="text"
                  id="admin-price-3"
                  defaultValue={adminSettings[3].price}
                  placeholder="Price (e.g., Custom Quote)"
                />
              </div>
              <button onClick={() => updateServiceData(3)}>Update Service 3</button>
            </div>
          </div>
        </div>

        <div className="admin-form">
          <h3>👤 User Watch History (Simulated)</h3>
          <p style={{ color: '#94a3b8' }}>*Data is dummy. Real user data (Name, Email) comes from a secure backend.</p>

          <div className="user-data-table">
            <div className="user-data-row" style={{ background: '#1e293b', fontWeight: 700 }}>
              <span>User (Email)</span>
              <span>Videos Watched (Green Tick)</span>
              <span>Est. Value</span>
            </div>
            <div className="user-data-row">
              <span>Jane Doe (jane@example.com)</span>
              <span>Video 1, Video 3</span>
              <span>$500 USD</span>
            </div>
            <div className="user-data-row">
              <span>Ali Khan (ali@gmail.com)</span>
              <span>Video 1, Video 2</span>
              <span>$500 USD + 80,000 RS</span>
            </div>
            <div className="user-data-row">
              <span>Sana Butt (sana@mail.com)</span>
              <span>Video 2</span>
              <span>80,000 RS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

