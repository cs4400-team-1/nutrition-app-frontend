import { useEffect, useState } from 'react';
import userIcon from '../assets/user_icon.png';
import { changeUserName, changeEmail, changeLang, delAcc, changeTheme, type ThemeMode, applyTheme } from './userScript';

export default function userPage() {
    const [userName, setUserName] = useState<string>('UserName');
    const [email, setEmail] = useState<string>('example@example.com');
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

    const themeLabel = theme.charAt(0).toUpperCase() + theme.slice(1);

    return (
        <div style={{padding: '2rem', textAlign: 'center'}}>
            <h1>User Page</h1>

            <img src={userIcon} 
                alt='User icon'  
                style={{
                    display: 'block',
                    width: '100px',
                    height: '100px',
                    margin: '0 auto'
                }}
            />

            <h2>NAME</h2>
            <p id='userName'>{userName}</p>
            <p 
                style={{color: 'blue'}}
                onClick={() => changeUserName(userName, setUserName)}
            >Change name</p>

            <h2>EMAIL</h2>
            <p id='email'>{email}</p>
            <p 
                style={{color: 'blue'}}
                onClick={() => changeEmail(email, setEmail)}
            >Change email</p>

            <h2>Language</h2>
            <p id='language'>English</p>
            <p 
                style={{color: 'blue'}}
                onClick={() => changeLang()}
            >Change language</p>

            <h2>Theme</h2>
            <p id='theme'>{themeLabel}</p>
            <p 
                style={{color: 'blue'}}
                onClick={() => changeTheme(theme, setTheme)}
            >Change theme</p>

            <h2 id='account'>Account</h2>
            <p 
                style={{color: 'red'}}
                onClick={() => delAcc()}
            >Delete Account</p>
        </div>
    );
}