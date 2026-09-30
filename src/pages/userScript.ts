import type { Dispatch, SetStateAction } from "react";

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