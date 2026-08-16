import {Link,useNavigate} from 'react-router-dom';
import {useEffect,useState} from 'react';
import {useAuth} from '../context/AuthContext.jsx';
export default function Layout({children}){
 const{user,logout}=useAuth(); const nav=useNavigate(); const [dataSaver,setDataSaver]=useState(()=>localStorage.getItem('grameen-data-saver')==='1');
 useEffect(()=>{document.body.classList.toggle('data-saver',dataSaver);localStorage.setItem('grameen-data-saver',dataSaver?'1':'0');},[dataSaver]);
 return <><header><Link className="brand" to="/">🌱 Grameen Classroom</Link><nav><Link to="/dashboard">Dashboard</Link><Link to="/resources">Resources</Link><Link to="/roadmap">Roadmap</Link><Link to="/quiz">AI Quiz</Link><Link to="/progress">Progress</Link><Link to="/profile">Profile</Link><button className="data-toggle" onClick={()=>setDataSaver(v=>!v)}>{dataSaver?'⚡ Data Saver ON':'⚡ Data Saver'}</button><button onClick={async()=>{await logout();nav('/login')}}>Logout</button></nav></header><main>{children}</main><footer>Grameen Classroom · Learn • Practice • Progress • Level Up</footer></>}
