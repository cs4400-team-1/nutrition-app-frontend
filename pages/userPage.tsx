import userIcon from '../assets/user_icon.png'

export default function userPage() {
    return (
        <div style={{padding: '2rem', textAlign: 'center'}}>
            <h1>User Page</h1>
            <p>Welcome to the user info board!</p>

            <img src={userIcon} alt='User icon' width="100" height="100" style={{justifyContent: 'flex-start'}}/>

            <h3>NAME</h3>
            <p>UserName</p>
            <p style={{color: 'blue'}}>Change name</p>
        </div>
    );
}