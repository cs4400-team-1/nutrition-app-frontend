import userIcon from '../assets/user_icon.png'

export default function userPage() {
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
            <p id='userName'>UserName</p>
            <p style={{color: 'blue'}}>Change name</p>

            <h2>EMAIL</h2>
            <p id='email'>example@example.com</p>
            <p style={{color: 'blue'}}>Change email</p>

            <h2>Language</h2>
            <p id='language'>English</p>
            <p style={{color: 'blue'}}>Change language</p>

            <h2>Theme</h2>
            <p id='theme'>System Theme</p>
            <p style={{color: 'blue'}}>Change theme</p>

            <h2 id='account'>Account</h2>
            <p style={{color: 'red'}}>Delete Account</p>
        </div>
    );
}