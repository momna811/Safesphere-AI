import React, { useMemo, useState } from 'react';
import {
  Menu, X, Camera, AlertTriangle, Users, UserRound, ChartNoAxesCombined,
  Settings, Sun, Moon, Languages, Shield, ShieldCheck, Search, Plus,
  MoreVertical, MapPin, Wifi, WifiOff, Play, Download, Share2, Trash2,
  Upload, Eye, EyeOff, Activity, Clock3, Video, Building2, Phone,
  Mail, Pencil, Save, ChevronRight, CircleUserRound, Bell, LockKeyhole,
  Server, HardDrive, CheckCircle2, Filter, CalendarDays, FileVideo,
  RadioTower, KeyRound, RefreshCw
} from 'lucide-react';

const sections = [
  { id: 'cameras', label: 'Cameras', icon: Camera },
  { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
  { id: 'employees', label: 'Employees', icon: Users },
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { id: 'settings', label: 'Settings', icon: Settings }
];

const initialCameras = [
  { id: 1, name: 'Main Entrance', location: 'Ground Floor · Entrance', ip: '192.168.1.101', status: 'Online', model: 'TP-Link Tapo C200' },
  { id: 2, name: 'Reception', location: 'Ground Floor · Reception', ip: '192.168.1.102', status: 'Online', model: 'TP-Link Tapo C200' },
  { id: 3, name: 'Parking Area', location: 'Basement · Parking', ip: '192.168.1.103', status: 'Offline', model: 'TP-Link Tapo C200' },
  { id: 4, name: 'Back Corridor', location: 'First Floor · Corridor', ip: '192.168.1.104', status: 'Online', model: 'TP-Link Tapo C200' }
];

const initialEmployees = [
  { id: 1, name: 'Ahmed Raza', cnic: '35202-1234567-1', phone: '0300-1234567', email: 'ahmed@example.com', role: 'Security Officer', face: 'Uploaded' },
  { id: 2, name: 'Usman Ali', cnic: '35202-7654321-2', phone: '0301-2345678', email: 'usman@example.com', role: 'Security Officer', face: 'Pending' },
  { id: 3, name: 'Bilal Khan', cnic: '35202-2345678-3', phone: '0302-3456789', email: 'bilal@example.com', role: 'Security Officer', face: 'Uploaded' },
  { id: 4, name: 'Hassan Shah', cnic: '35202-8765432-4', phone: '0303-4567890', email: 'hassan@example.com', role: 'Security Officer', face: 'Not added' }
];

const initialIncidents = [
  { id: 'INC-2026-0042', type: 'Unusual movement', camera: 'Main Entrance', date: '04 Dec 2026 · 12:08 AM', status: 'Needs review', duration: '06:00' },
  { id: 'INC-2026-0041', type: 'Restricted area entry', camera: 'Back Corridor', date: '03 Dec 2026 · 09:42 PM', status: 'Reviewed', duration: '06:00' },
  { id: 'INC-2026-0040', type: 'Person detected after hours', camera: 'Parking Area', date: '03 Dec 2026 · 11:16 PM', status: 'Reviewed', duration: '06:00' }
];

function Field({ label, value, onChange, placeholder = '', type = 'text', required = false, options }) {
  return <label className="db-field"><span>{label}{required && <b> *</b>}</span>
    {options ? <select value={value} onChange={e => onChange(e.target.value)} required={required}>{options.map(o => <option key={o} value={o}>{o}</option>)}</select>
      : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} required={required} />}
  </label>;
}

function CameraVisual({ camera, selected, onClick, large = false }) {
  return <button type="button" onClick={onClick} className={`camera-visual ${selected ? 'selected' : ''} ${large ? 'camera-main' : ''}`}>
    <div className="camera-grid-bg" />
    <div className="camera-visual-top"><span className={`status-dot ${camera.status === 'Online' ? 'online' : 'offline'}`} />{camera.status.toUpperCase()}<span className="camera-live">{camera.status === 'Online' ? 'LIVE PREVIEW' : 'NO SIGNAL'}</span></div>
    <div className="camera-placeholder"><Camera size={large ? 42 : 27}/><strong>{camera.name}</strong><small>{camera.status === 'Online' ? 'Stream preview unavailable' : 'Camera is offline'}</small></div>
    <div className="camera-visual-bottom"><span>{camera.location}</span><span>{camera.ip}</span></div>
  </button>;
}

export default function Dashboard({ user, onSignOut, onMessage }) {
  const [section, setSection] = useState('cameras');
  const [drawer, setDrawer] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [language, setLanguage] = useState('EN');
  const [cameras, setCameras] = useState(initialCameras);
  const [selectedCamera, setSelectedCamera] = useState(1);
  const [showCameraForm, setShowCameraForm] = useState(false);
  const [cameraForm, setCameraForm] = useState({ name: '', location: '', ip: '', model: 'TP-Link Tapo C200', port: '554', username: '', password: '', protocol: 'RTSP' });
  const [employees, setEmployees] = useState(initialEmployees);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [employeeForm, setEmployeeForm] = useState({ name: '', cnic: '', phone: '', email: '', role: 'Security Officer' });
  const [employeePhoto, setEmployeePhoto] = useState(null);
  const [faceFile, setFaceFile] = useState(null);
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [incidents, setIncidents] = useState(initialIncidents);
  const [organization, setOrganization] = useState({ name: '', type: 'Shopping Mall', phone: user?.phone || '', email: user?.email || '', address: '' });
  const [emergency, setEmergency] = useState([{ name: '', cnic: '', phone: '', email: '' }, { name: '', cnic: '', phone: '', email: '' }]);
  const [search, setSearch] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);

  const activeCamera = cameras.find(c => c.id === selectedCamera) || cameras[0];
  const filteredEmployees = useMemo(() => employees.filter(e => `${e.name} ${e.cnic} ${e.phone}`.toLowerCase().includes(search.toLowerCase())), [employees, search]);
  const setCameraField = (key, value) => setCameraForm(old => ({ ...old, [key]: value }));
  const setEmployeeField = (key, value) => setEmployeeForm(old => ({ ...old, [key]: value }));

  function addCamera(e) {
    e.preventDefault();
    const camera = { ...cameraForm, id: Date.now(), status: 'Offline' };
    setCameras(old => [...old, camera]);
    setSelectedCamera(camera.id);
    setCameraForm({ name: '', location: '', ip: '', model: 'TP-Link Tapo C200', port: '554', username: '', password: '', protocol: 'RTSP' });
    setShowCameraForm(false);
    onMessage('Camera saved in this dashboard preview. Connect the backend to activate its stream.');
  }
  function addEmployee(e) {
    e.preventDefault();
    const password = `Sentinel@${Math.random().toString(36).slice(2, 8)}!`;
    const employee = { ...employeeForm, id: Date.now(), face: faceFile ? 'Uploaded' : 'Not added', photoName: employeePhoto?.name || '' };
    setEmployees(old => [...old, employee]);
    setGeneratedPassword(password);
    setShowEmployeeForm(false);
    setEmployeeForm({ name: '', cnic: '', phone: '', email: '', role: 'Security Officer' });
    setEmployeePhoto(null); setFaceFile(null);
    onMessage('Employee added locally. Password generated; SMS/email delivery needs backend integration.');
  }
  function deleteEmployee(id) { setEmployees(old => old.filter(e => e.id !== id)); onMessage('Employee removed from this preview.'); }
  function updateEmergency(index, key, value) {
    setEmergency(old => old.map((person, i) => i === index ? { ...person, [key]: value } : person));
  }
  function selectSection(id) { setSection(id); setDrawer(false); }

  return <div className={`sentinel-dashboard ${theme}`}>
    <header className="db-topbar">
      <div className="db-brand"><span className="db-brand-icon"><Shield size={21}/></span><span>SENTINEL <b>AI</b></span></div>
      <div className="db-top-actions">
        <span className="db-secure"><i/> SECURE ACCESS</span>
        <select className="db-language" aria-label="Language" value={language} onChange={e => setLanguage(e.target.value)}><option>EN</option><option>ES</option><option>UR</option></select>
        <button className="db-icon-btn" title="Toggle theme" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button>
        <button className="db-icon-btn menu-trigger" title="Open menu" onClick={() => setDrawer(true)}><Menu size={20}/></button>
      </div>
    </header>

    {drawer && <div className="db-drawer-backdrop" onClick={() => setDrawer(false)}>
      <aside className="db-drawer" onClick={e => e.stopPropagation()}>
        <div className="db-drawer-head"><div className="db-brand"><span className="db-brand-icon"><Shield size={20}/></span><span>SENTINEL <b>AI</b></span></div><button className="db-icon-btn" onClick={() => setDrawer(false)}><X size={19}/></button></div>
        <div className="db-drawer-label">WORKSPACE MENU</div>
        <nav>{sections.map(item => { const Icon = item.icon; return <button key={item.id} className={`db-nav-item ${section === item.id ? 'active' : ''}`} onClick={() => selectSection(item.id)}><Icon size={18}/><span>{item.label}</span><ChevronRight size={15}/></button>; })}</nav>
        <div className="db-drawer-bottom"><div className="db-user-mini"><span className="db-avatar">{user?.first_name?.[0] || 'S'}</span><div><strong>{user ? `${user.first_name || ''} ${user.last_name || ''}` : 'Sentinel Owner'}</strong><small>Organization administrator</small></div></div><button className="db-nav-item signout-item" onClick={onSignOut}><LockKeyhole size={17}/>Sign out</button></div>
      </aside>
    </div>}

    <main className="db-main">
      <div className="db-page-heading"><div><div className="db-eyebrow">INTELLIGENT SECURITY PLATFORM / WORKSPACE</div><h1>{sections.find(s => s.id === section)?.label}</h1><p>Monitor your organization and manage security operations.</p></div><div className="db-heading-date"><span className="db-online-pulse"/> SYSTEM OVERVIEW <small>LOCAL PREVIEW</small></div></div>

      {section === 'cameras' && <section>
        <div className="db-section-toolbar"><div><h2>Camera monitoring</h2><p>{cameras.length} registered cameras · Select a feed to make it the primary view</p></div><button className="db-primary-btn" onClick={() => setShowCameraForm(v => !v)}><Plus size={17}/> Add camera</button></div>
        <div className="db-camera-layout">
          <div className="db-primary-camera">{activeCamera ? <CameraVisual camera={activeCamera} selected large onClick={() => {}}/> : <div className="db-empty">Add a camera to begin monitoring.</div>}
            <div className="db-primary-meta"><div><strong>{activeCamera?.name || 'No camera selected'}</strong><small><MapPin size={12}/> {activeCamera?.location || '—'} · {activeCamera?.model || ''}</small></div><span className={`db-status ${activeCamera?.status === 'Online' ? 'good' : 'bad'}`}>{activeCamera?.status || 'Not configured'}</span></div>
          </div>
          <div className="db-camera-rail"><div className="db-rail-head">ALL CAMERAS <span>{cameras.length}</span></div>
            {cameras.filter(c => c.id !== selectedCamera).map(camera => <CameraVisual key={camera.id} camera={camera} selected={false} onClick={() => setSelectedCamera(camera.id)}/>)}
            {cameras.length === 1 && <div className="db-empty">Other camera feeds will appear here.</div>}
          </div>
        </div>
        {showCameraForm && <form className="db-form-card" onSubmit={addCamera}><div className="db-form-title"><div><h3>Register a camera</h3><p>Enter the network details for your Tapo C200 or compatible IP camera.</p></div><button type="button" className="db-icon-btn" onClick={() => setShowCameraForm(false)}><X size={18}/></button></div>
          <div className="db-form-grid">
            <Field label="Camera name" value={cameraForm.name} onChange={v => setCameraField('name',v)} placeholder="e.g. Main Entrance" required/>
            <Field label="Location" value={cameraForm.location} onChange={v => setCameraField('location',v)} placeholder="e.g. Ground floor" required/>
            <Field label="IP address" value={cameraForm.ip} onChange={v => setCameraField('ip',v)} placeholder="192.168.1.100" required/>
            <Field label="Camera model" value={cameraForm.model} onChange={v => setCameraField('model',v)} options={['TP-Link Tapo C200','TP-Link Tapo C210','Other ONVIF / IP camera']}/>
            <Field label="Stream protocol" value={cameraForm.protocol} onChange={v => setCameraField('protocol',v)} options={['RTSP','ONVIF']}/>
            <Field label="Port" value={cameraForm.port} onChange={v => setCameraField('port',v)} placeholder="554"/>
            <Field label="Camera username" value={cameraForm.username} onChange={v => setCameraField('username',v)} placeholder="Camera account username"/>
            <Field label="Camera password" value={cameraForm.password} onChange={v => setCameraField('password',v)} type="password" placeholder="Camera account password"/>
          </div><div className="db-note"><ShieldCheck size={15}/> Credentials should be stored securely by the backend, not in browser storage. Tapo C200 RTSP/ONVIF availability depends on model firmware and camera configuration.</div>
          <div className="db-form-actions"><button type="button" className="db-secondary-btn" onClick={() => setShowCameraForm(false)}>Cancel</button><button className="db-primary-btn"><Save size={16}/> Save camera</button></div>
        </form>}
      </section>}

      {section === 'incidents' && <section>
        <div className="db-section-toolbar"><div><h2>Incident recordings</h2><p>Review event clips with a three-minute lead-in and three-minute follow-up.</p></div><div className="db-filter-pill"><Filter size={15}/> All incidents</div></div>
        <div className="db-info-banner"><Video size={18}/><div><strong>6-minute incident clip</strong><p>Target recording: 3 minutes before the detected event and 3 minutes after it. Recording and retention require the camera/AI backend.</p></div></div>
        <div className="db-table-wrap"><table className="db-table"><thead><tr><th>INCIDENT</th><th>CAMERA / TYPE</th><th>DATE & TIME</th><th>STATUS</th><th>CLIP</th><th>ACTIONS</th></tr></thead><tbody>
          {incidents.map(item => <tr key={item.id}><td><strong>{item.id}</strong></td><td><b>{item.type}</b><small>{item.camera}</small></td><td>{item.date}</td><td><span className={`db-status ${item.status === 'Reviewed' ? 'good' : 'warning'}`}>{item.status}</span></td><td><span className="db-duration"><Clock3 size={13}/> {item.duration}</span></td><td><div className="db-row-actions"><button title="Download clip" onClick={() => onMessage('No video file is connected yet. Download will work after recording storage is integrated.')}><Download size={16}/></button><button title="Share clip" onClick={() => onMessage('Sharing will be enabled when incident files are stored on the backend.')}><Share2 size={16}/></button><button title="Delete incident" onClick={() => setIncidents(old => old.filter(x => x.id !== item.id))}><Trash2 size={16}/></button></div></td></tr>)}
        </tbody></table>{incidents.length === 0 && <div className="db-empty">No incidents to display.</div>}</div>
      </section>}

      {section === 'employees' && <section>
        <div className="db-section-toolbar"><div><h2>Security personnel</h2><p>Manage employee records, profile photos and facial-recognition files.</p></div><button className="db-primary-btn" onClick={() => setShowEmployeeForm(v => !v)}><Plus size={17}/> Add employee</button></div>
        <div className="db-stats-row"><div><span>TOTAL EMPLOYEES</span><strong>{employees.length}</strong></div><div><span>FACE DATA UPLOADED</span><strong>{employees.filter(e => e.face === 'Uploaded').length}</strong></div><div><span>NEEDS ATTENTION</span><strong>{employees.filter(e => e.face !== 'Uploaded').length}</strong></div></div>
        <div className="db-search"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search employees by name, CNIC or phone"/></div>
        <div className="db-employee-grid">{filteredEmployees.map(emp => <article className="db-employee-card" key={emp.id}><div className="db-employee-top"><div className="db-employee-avatar">{emp.name.split(' ').map(x => x[0]).slice(0,2).join('')}</div><button className="db-icon-btn" title="Delete employee" onClick={() => deleteEmployee(emp.id)}><Trash2 size={16}/></button></div><h3>{emp.name}</h3><span className="db-role">{emp.role}</span><div className="db-employee-details"><span><Shield size={13}/> {emp.cnic}</span><span><Phone size={13}/> {emp.phone}</span><span><Mail size={13}/> {emp.email}</span></div><div className="db-face-status"><span>FACIAL DATA</span><b className={emp.face === 'Uploaded' ? 'text-good' : 'text-warning'}>{emp.face}</b></div><label className="db-upload-inline"><Upload size={14}/> {emp.face === 'Uploaded' ? 'Replace face data' : 'Upload face data'}<input type="file" accept=".jpg,.jpeg,.png,.webp,.json,.csv" onChange={e => { if(e.target.files?.[0]) { setEmployees(old => old.map(x => x.id === emp.id ? {...x, face:'Uploaded'} : x)); onMessage('File selected for this employee in the preview. Backend storage is not connected.'); }}}/></label></article>)}</div>
        {showEmployeeForm && <form className="db-form-card" onSubmit={addEmployee}><div className="db-form-title"><div><h3>Add security employee</h3><p>All identity and contact fields are required.</p></div><button type="button" className="db-icon-btn" onClick={() => setShowEmployeeForm(false)}><X size={18}/></button></div>
          <div className="db-form-grid"><Field label="Full name" value={employeeForm.name} onChange={v => setEmployeeField('name',v)} placeholder="Employee full name" required/><Field label="CNIC number" value={employeeForm.cnic} onChange={v => setEmployeeField('cnic',v)} placeholder="35202-1234567-1" required/><Field label="Phone number" value={employeeForm.phone} onChange={v => setEmployeeField('phone',v)} placeholder="+92 300 1234567" required/><Field label="Gmail / email address" value={employeeForm.email} onChange={v => setEmployeeField('email',v)} type="email" placeholder="employee@gmail.com" required/><Field label="Role" value={employeeForm.role} onChange={v => setEmployeeField('role',v)} options={['Security Officer','Supervisor','Security Manager']}/><label className="db-field"><span>Employee picture *</span><input type="file" accept="image/*" required onChange={e => setEmployeePhoto(e.target.files?.[0] || null)}/></label><label className="db-field db-file-field"><span>Facial recognition data file</span><input type="file" accept=".jpg,.jpeg,.png,.webp,.json,.csv" onChange={e => setFaceFile(e.target.files?.[0] || null)}/></label></div>
          <div className="db-note"><KeyRound size={15}/> A temporary password is generated for the new employee. Sending it by SMS/email is not active yet; it needs a secure backend email/SMS service. Prefer sending a one-time setup link instead of a permanent password.</div>
          <div className="db-form-actions"><button type="button" className="db-secondary-btn" onClick={() => setShowEmployeeForm(false)}>Cancel</button><button className="db-primary-btn"><Plus size={16}/> Add employee</button></div>
        </form>}
        {generatedPassword && <div className="db-generated-password"><div><strong>Temporary password generated</strong><p>Copy this for testing only. Do not send credentials through an insecure channel.</p><code>{generatedPassword}</code></div><button className="db-secondary-btn" onClick={() => {navigator.clipboard?.writeText(generatedPassword); onMessage('Temporary password copied if clipboard permission is available.');}}>Copy password</button><button className="db-icon-btn" onClick={() => setGeneratedPassword('')}><X size={16}/></button></div>}
      </section>}

      {section === 'profile' && <section>
        <div className="db-profile-card db-owner-card"><div className="db-profile-symbol"><CircleUserRound size={25}/></div><div><span>REGISTERED ACCOUNT OWNER</span><h3>{user ? `${user.first_name || ''} ${user.last_name || ''}` : 'Sentinel AI Owner'}</h3><p><Mail size={12}/> {user?.email || 'Email not available'} &nbsp; <Phone size={12}/> {user?.phone || 'Phone not available'}</p><small>CNIC: {user?.cnic || 'Not available from current account response'}</small></div><span className="db-status good"><ShieldCheck size={13}/> ACCOUNT</span></div>
        <div className="db-section-toolbar"><div><h2>Organization profile</h2><p>Owner information, organization details and emergency response contacts.</p></div><button className="db-primary-btn" onClick={() => setEditingProfile(v => !v)}><Pencil size={16}/>{editingProfile ? 'Finish editing' : 'Edit profile'}</button></div>
        <div className="db-profile-card"><div className="db-profile-banner"><div className="db-profile-symbol"><Building2 size={27}/></div><div><span>ORGANIZATION ACCOUNT</span><h2>{organization.name || 'Your organization name'}</h2><p>{organization.type}</p></div><span className="db-status good"><CheckCircle2 size={13}/> OWNER ACCOUNT</span></div>
          <div className="db-profile-fields">{editingProfile ? <><Field label="Organization name" value={organization.name} onChange={v => setOrganization(o => ({...o,name:v}))} placeholder="Enter organization name" required/><Field label="Organization type" value={organization.type} onChange={v => setOrganization(o => ({...o,type:v}))} options={['Hostel','Shopping Mall','Store','Clinic','Pharmacy','School','University','Hospital','Office','Warehouse','Other']}/><Field label="Verified phone number" value={organization.phone} onChange={v => setOrganization(o => ({...o,phone:v}))} placeholder="+92..." required/><Field label="Verified email address" value={organization.email} onChange={v => setOrganization(o => ({...o,email:v}))} type="email" required/><Field label="Organization address" value={organization.address} onChange={v => setOrganization(o => ({...o,address:v}))} placeholder="Full address"/></> : <><div><span>ORGANIZATION NAME</span><strong>{organization.name || 'Not provided'}</strong></div><div><span>ORGANIZATION TYPE</span><strong>{organization.type}</strong></div><div><span>VERIFIED PHONE</span><strong>{organization.phone || 'Not verified'}</strong></div><div><span>VERIFIED EMAIL</span><strong>{organization.email || 'Not verified'}</strong></div><div className="wide"><span>ADDRESS</span><strong>{organization.address || 'Not provided'}</strong></div></>}</div>
          {editingProfile && <div className="db-form-actions"><button className="db-primary-btn" onClick={() => {setEditingProfile(false); onMessage('Organization profile updated in this preview.');}}><Save size={16}/> Save profile</button></div>}
        </div>
        <div className="db-emergency-heading"><div><h2>Emergency contact persons</h2><p>Choose two employees who will be contacted during an emergency.</p></div><span className="db-required-tag">2 CONTACTS REQUIRED</span></div>
        <div className="db-emergency-grid">{emergency.map((person,i) => <div className="db-form-card" key={i}><div className="db-form-title"><div><h3>Emergency contact {i+1}</h3><p>Employee / security response contact</p></div><span className="db-contact-number">0{i+1}</span></div><div className="db-form-grid"><Field label="Full name" value={person.name} onChange={v => updateEmergency(i,'name',v)} placeholder="Full name" required/><Field label="CNIC number" value={person.cnic} onChange={v => updateEmergency(i,'cnic',v)} placeholder="35202-1234567-1" required/><Field label="Phone number" value={person.phone} onChange={v => updateEmergency(i,'phone',v)} placeholder="+92..." required/><Field label="Email address" value={person.email} onChange={v => updateEmergency(i,'email',v)} type="email" placeholder="name@gmail.com" required/></div></div>)}</div>
        <div className="db-note"><Users size={15}/> Emergency contacts should also exist in the Employees list. Linking and validation will be handled by the backend.</div>
      </section>}

      {section === 'analytics' && <section>
        <div className="db-section-toolbar"><div><h2>Security analytics</h2><p>Operational snapshot of cameras, incidents and staff records.</p></div><div className="db-filter-pill"><CalendarDays size={15}/> Current overview</div></div>
        <div className="db-analytics-grid"><div className="db-analytics-card"><span><Camera size={16}/> REGISTERED CAMERAS</span><strong>{cameras.length}</strong><small>{cameras.filter(c=>c.status==='Online').length} online · {cameras.filter(c=>c.status!=='Online').length} offline</small></div><div className="db-analytics-card"><span><AlertTriangle size={16}/> RECORDED INCIDENTS</span><strong>{incidents.length}</strong><small>{incidents.filter(i=>i.status!=='Reviewed').length} awaiting review</small></div><div className="db-analytics-card"><span><Users size={16}/> EMPLOYEES</span><strong>{employees.length}</strong><small>{employees.filter(e=>e.face==='Uploaded').length} with facial data</small></div><div className="db-analytics-card"><span><Activity size={16}/> SYSTEM STATUS</span><strong>Standby</strong><small>AI processing not connected</small></div></div>
        <div className="db-form-card"><div className="db-form-title"><div><h3>Camera availability</h3><p>Current configured camera status</p></div><Activity size={19}/></div>{cameras.map(c => <div className="db-progress-row" key={c.id}><span>{c.name}</span><div className="db-progress"><i style={{width:c.status==='Online'?'100%':'0%'}}/></div><b className={c.status==='Online'?'text-good':'text-warning'}>{c.status}</b></div>)}</div>
      </section>}

      {section === 'settings' && <section>
        <div className="db-section-toolbar"><div><h2>System settings</h2><p>Configure platform preferences and security operations.</p></div></div>
        <div className="db-settings-grid">
          <div className="db-setting-card"><div className="db-setting-icon"><Bell size={20}/></div><div><h3>Notifications</h3><p>Incident alerts, camera offline warnings and response updates.</p><label className="db-toggle"><input type="checkbox" defaultChecked/><span/> Enable notifications</label></div></div>
          <div className="db-setting-card"><div className="db-setting-icon"><ShieldCheck size={20}/></div><div><h3>Incident review</h3><p>Potential events should be reviewed by a human before being marked confirmed.</p><label className="db-toggle"><input type="checkbox" defaultChecked/><span/> Require human confirmation</label></div></div>
          <div className="db-setting-card"><div className="db-setting-icon"><HardDrive size={20}/></div><div><h3>Recording retention</h3><p>Choose how long incident video clips should be retained.</p><select className="db-setting-select" defaultValue="30 days"><option>7 days</option><option>30 days</option><option>60 days</option><option>90 days</option></select></div></div>
          <div className="db-setting-card"><div className="db-setting-icon"><Server size={20}/></div><div><h3>System connection</h3><p>Backend API and camera stream processing connection status.</p><span className="db-status warning">Not connected</span></div></div>
        </div>
        <div className="db-note"><LockKeyhole size={15}/> Settings are currently interface-level preferences. Persistent settings, audit logs and access controls need backend endpoints.</div>
      </section>}
    </main>
    <footer className="db-footer"><span>© 2026 SENTINEL AI</span><span>INTELLIGENCE · SECURITY · RESPONSE</span></footer>
  </div>;
}
