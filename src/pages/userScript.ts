import type { Dispatch, SetStateAction } from "react";
export type ThemeMode = 'light' | 'dark' | 'system';

export function changeUserName(currentName: string, setUserName: Dispatch<SetStateAction<string>>): void {
    const newName = window.prompt("Enter your new user username:", currentName);

    if (newName !== null && newName.trim() !== '') {
        setUserName(newName.trim());
    }
}

export function changeEmail(currentEmail: string, setEmail: Dispatch<SetStateAction<string>>): void {
    const newEmail = window.prompt("Enter your new user username:", currentEmail);

    if (newEmail !== null && newEmail.trim() !== '') {
        setEmail(newEmail.trim());
    }
}

export function changeLang(): void {
    console.log("Change language clicked, Ohlay!");
}

//TODO change theme function
export function applyTheme(mode: ThemeMode): void {
    const root = document.documentElement;

    if (mode === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.setAttribute('data-bs-theme', prefersDark ? 'dark' : 'light');
    } else {
        root.setAttribute('data-bs-theme', mode);
    }

    localStorage.setItem('app-theme', mode);
}

export function changeTheme(currentTheme: ThemeMode, setTheme: Dispatch<SetStateAction<ThemeMode>>): void {
    const order: ThemeMode[] = ['system', 'light', 'dark'];
    const nextIndex = (order.indexOf(currentTheme) + 1) % order.length;
    const nextTheme = order[nextIndex];

    //console.log("Change theme clicked, currently under construction")
    setTheme(nextTheme);
    applyTheme(nextTheme);
}

export function delAcc(): void {
    console.log("Delete account clicked, so long partner :(");
}