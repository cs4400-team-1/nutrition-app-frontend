import { useEffect, useState } from 'react';
import { Alert, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import userIcon from '../user_icon.png';
import { auth, fetchProfile, useAuth, type Profile } from '../../lib/auth';
import { changeUserName, changeEmail, changeLang, delAcc, changeTheme, type ThemeMode, applyTheme } from './userScript';
import './userPage.css';

// Initials for the avatar, e.g. "Zach Burt" -> "ZB"
function initialsOf(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    const letters = parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0];
    return letters.toUpperCase();
}

// Same user always gets the same avatar colour
function hueOf(id: string): number {
    let total = 0;
    for (const char of id) total += char.charCodeAt(0);
    return total % 360;
}

function formatJoined(isoDate: string): string {
    return new Date(isoDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long' });
}

export default function UserPage() {
    const navigate = useNavigate();
    const { user, loading, profileError } = useAuth();

    // Tagged with the owner so a sign-out can't leave the last user's data on screen
    const [loaded, setLoaded] = useState<{ userId: string; profile: Profile } | null>(null);
    // Local edits win over what we loaded, until the page is reloaded
    const [nameEdit, setNameEdit] = useState<string>('');
    const [emailEdit, setEmailEdit] = useState<string>('');
    const [theme, setTheme] = useState<ThemeMode>(() => {
        return (localStorage.getItem('app-theme') as ThemeMode) || 'system';
    });

    useEffect(() => {
        applyTheme(theme);

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleSystmeChange = () => {
            if (theme === 'system') applyTheme('system');
        };

        mediaQuery.addEventListener('change', handleSystmeChange);
        return () => mediaQuery.removeEventListener('change', handleSystmeChange);
    }, [theme]);

    // Pull the saved profile so we can show the stored name and join date
    useEffect(() => {
        if (!user) return;

        let active = true;
        fetchProfile(auth)
            .then((saved) => {
                if (active && saved) setLoaded({ userId: user.id, profile: saved });
            })
            .catch(() => {});

        return () => {
            active = false;
        };
    }, [user]);

    const profile = user && loaded?.userId === user.id ? loaded.profile : null;
    const userName = nameEdit || profile?.name || user?.name || user?.email.split('@')[0] || '';
    const email = emailEdit || profile?.email || user?.email || '';

    const themeLabel = theme.charAt(0).toUpperCase() + theme.slice(1);
    const firstName = userName.trim().split(/\s+/)[0];

    if (loading) {
        return (
            <div className="profile__loading">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </Spinner>
            </div>
        );
    }

    return (
        <div className="profile">
            {profileError && <Alert variant="warning">{profileError}</Alert>}

            <div className="profile__hero">
                <div className="profile__avatar">
                    {user ? (
                        <span
                            className="profile__initials"
                            style={{ background: `hsl(${hueOf(user.id)} 55% 45%)` }}
                            aria-hidden="true"
                        >
                            {initialsOf(userName || user.email)}
                        </span>
                    ) : (
                        <img src={userIcon} alt="" />
                    )}
                </div>

                <div className="profile__identity">
                    {user ? (
                        <>
                            <p className="profile__greeting">Welcome back{firstName ? `, ${firstName}` : ''}</p>
                            <h1 className="profile__name">{userName}</h1>
                            <p className="profile__email">{email}</p>
                            <div className="profile__badges">
                                {profile && <span className="profile__badge">Member since {formatJoined(profile.createdAt)}</span>}
                                <span className="profile__badge">{themeLabel} theme</span>
                            </div>
                        </>
                    ) : (
                        <>
                            <h1 className="profile__name">You're not signed in</h1>
                            <p className="profile__email">Sign in to see your name, email and account details.</p>
                            <button type="button" className="profile__signin" onClick={() => navigate('/sign-in')}>
                                Sign in
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="profile__section">
                <h2 className="profile__section-title">Account</h2>
                <div className="profile__rows">
                    <div className="profile__row">
                        <div>
                            <p className="profile__row-label">Name</p>
                            <p className="profile__row-value" id="userName">{userName || '—'}</p>
                        </div>
                        <button
                            type="button"
                            className="profile__action"
                            onClick={() => changeUserName(userName, setNameEdit)}
                        >
                            Change name
                        </button>
                    </div>

                    <div className="profile__row">
                        <div>
                            <p className="profile__row-label">Email</p>
                            <p className="profile__row-value" id="email">{email || '—'}</p>
                        </div>
                        <button
                            type="button"
                            className="profile__action"
                            onClick={() => changeEmail(email, setEmailEdit)}
                        >
                            Change email
                        </button>
                    </div>
                </div>
            </div>

            <div className="profile__section">
                <h2 className="profile__section-title">Preferences</h2>
                <div className="profile__rows">
                    <div className="profile__row">
                        <div>
                            <p className="profile__row-label">Language</p>
                            <p className="profile__row-value" id="language">English</p>
                        </div>
                        <button type="button" className="profile__action" onClick={() => changeLang()}>
                            Change language
                        </button>
                    </div>

                    <div className="profile__row">
                        <div>
                            <p className="profile__row-label">Theme</p>
                            <p className="profile__row-value" id="theme">{themeLabel}</p>
                        </div>
                        <button
                            type="button"
                            className="profile__action"
                            onClick={() => changeTheme(theme, setTheme)}
                        >
                            Change theme
                        </button>
                    </div>
                </div>
            </div>

            <div className="profile__section">
                <h2 className="profile__section-title" id="account">Danger zone</h2>
                <div className="profile__rows">
                    <div className="profile__row">
                        <div>
                            <p className="profile__row-value">Delete your account</p>
                            <p className="profile__row-label">This removes your saved recipes and cannot be undone.</p>
                        </div>
                        <button
                            type="button"
                            className="profile__action profile__action--danger"
                            onClick={() => delAcc()}
                        >
                            Delete Account
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
