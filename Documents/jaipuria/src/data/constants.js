// src/data/constants.js

export const SCHOOL = {
  name:    'Jaipuria Podcast',
  nameHi:  'जयपुरिया पॉडकास्ट',
  tagline: 'The Student Voice Portal',
  taglineHi: 'छात्र आवाज़ पोर्टल',
  fullName: 'Seth Anandram Jaipuria School',
  email:   'podcast@jaipuria.edu.in',
  phone:   '+91-522-400-0000',
  city:    'Lucknow, Uttar Pradesh',
}

export const CATEGORIES = [
  { id: 'bullying',   en: 'Bullying / Harassment',               hi: 'बदमाशी / उत्पीड़न',               icon: '🚨', urgent: true  },
  { id: 'teaching',   en: 'Teaching Quality / Method',            hi: 'शिक्षण गुणवत्ता / विधि',           icon: '📚', urgent: false },
  { id: 'facilities', en: 'Facilities (Classroom, Toilet, Water)', hi: 'सुविधाएं (कक्षा, शौचालय, पानी)', icon: '🏫', urgent: false },
  { id: 'safety',     en: 'Safety / Security',                    hi: 'सुरक्षा / संरक्षण',               icon: '🛡️', urgent: true  },
  { id: 'mental',     en: 'Mental Health / Stress',               hi: 'मानसिक स्वास्थ्य / तनाव',          icon: '🧠', urgent: true  },
  { id: 'food',       en: 'Food / Canteen',                       hi: 'भोजन / कैंटीन',                   icon: '🍱', urgent: false },
  { id: 'grading',    en: 'Unfair Grading / Exam',                hi: 'अनुचित ग्रेडिंग / परीक्षा',       icon: '📝', urgent: false },
  { id: 'cyber',      en: 'Cyber Bullying',                       hi: 'साइबर बदमाशी',                    icon: '💻', urgent: true  },
  { id: 'transport',  en: 'Transportation / Bus',                 hi: 'परिवहन / बस',                     icon: '🚌', urgent: false },
  { id: 'staff',      en: 'Staff Behaviour',                      hi: 'स्टाफ व्यवहार',                    icon: '👨‍🏫', urgent: false },
  { id: 'infrastructure', en: 'Infrastructure / Building',        hi: 'बुनियादी ढांचा / इमारत',           icon: '🏗️', urgent: false },
  { id: 'other',      en: 'Other',                                hi: 'अन्य',                            icon: '📋', urgent: false },
]

export const SEVERITIES = [
  { id: 'low',    en: 'Low',    hi: 'कम',         color: '#16a34a', bg: '#dcfce7', darkBg: '#14532d', emoji: '🟢', desc: 'Minor issue, no immediate risk' },
  { id: 'medium', en: 'Medium', hi: 'मध्यम',      color: '#d97706', bg: '#fef3c7', darkBg: '#78350f', emoji: '🟡', desc: 'Needs attention soon' },
  { id: 'high',   en: 'High',   hi: 'उच्च',       color: '#ea580c', bg: '#ffedd5', darkBg: '#7c2d12', emoji: '🟠', desc: 'Serious issue requiring prompt action' },
  { id: 'urgent', en: 'Urgent', hi: 'अत्यावश्यक', color: '#dc2626', bg: '#fee2e2', darkBg: '#7f1d1d', emoji: '🔴', desc: 'Immediate attention required' },
]

export const STATUSES = [
  { id: 'pending',    en: 'Pending',      hi: 'लंबित',       color: '#6b7280', bg: '#f3f4f6', step: 1 },
  { id: 'review',     en: 'Under Review', hi: 'समीक्षाधीन',  color: '#2563eb', bg: '#dbeafe', step: 2 },
  { id: 'inprogress', en: 'In Progress',  hi: 'प्रगति में',  color: '#d97706', bg: '#fef3c7', step: 3 },
  { id: 'resolved',   en: 'Resolved',     hi: 'हल हो गया',   color: '#16a34a', bg: '#dcfce7', step: 4 },
  { id: 'closed',     en: 'Closed',       hi: 'बंद',         color: '#6b7280', bg: '#f3f4f6', step: 5 },
]

export const ADMIN_USERS = [
  { id: 'principal',  email: 'principal@jaipuria.edu.in',  password: 'Jaipuria@2024!', name: 'Dr. Meenakshi Sharma', role: 'Principal',           roleHi: 'प्रधानाचार्य',      avatar: '👩‍💼', permissions: ['all'] },
  { id: 'committee',  email: 'grievance@jaipuria.edu.in',  password: 'Committee@2024', name: 'Mr. Rohit Agarwal',    role: 'Grievance Committee',  roleHi: 'शिकायत समिति',     avatar: '👨‍🏫', permissions: ['view','reply','assign','status'] },
  { id: 'counselor',  email: 'counselor@jaipuria.edu.in',  password: 'Counselor@2024', name: 'Ms. Priya Srivastava', role: 'School Counselor',     roleHi: 'परामर्शदाता',       avatar: '👩‍⚕️', permissions: ['view','reply','mental'] },
  { id: 'it_admin',   email: 'itadmin@jaipuria.edu.in',    password: 'ITAdmin@2024',   name: 'Mr. Suresh Kumar',     role: 'IT Administrator',     roleHi: 'आईटी प्रशासक',     avatar: '🧑‍💻', permissions: ['all'] },
]

export const POLLS = [
  { id: 'p1', en: 'How safe do you feel at school?',              hi: 'आप स्कूल में कितना सुरक्षित महसूस करते हैं?',      type: 'rating' },
  { id: 'p2', en: 'Are the toilets cleaned regularly?',           hi: 'क्या शौचालय नियमित रूप से साफ किए जाते हैं?',      type: 'yesno'  },
  { id: 'p3', en: 'Is the canteen food of good quality?',         hi: 'क्या कैंटीन का खाना अच्छी गुणवत्ता का है?',        type: 'yesno'  },
  { id: 'p4', en: 'Do teachers explain topics clearly?',          hi: 'क्या शिक्षक विषयों को स्पष्ट रूप से समझाते हैं?', type: 'rating' },
  { id: 'p5', en: 'Would you recommend this school to a friend?', hi: 'क्या आप इस स्कूल को एक मित्र को सुझाएंगे?',       type: 'yesno'  },
  { id: 'p6', en: 'How satisfied are you with school facilities?',hi: 'आप स्कूल सुविधाओं से कितने संतुष्ट हैं?',          type: 'rating' },
]

// ─── Code Generator ──────────────────────────────────────────────────────────
export function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'JP-'
  for (let i = 0; i < 4; i++) code += Math.floor(Math.random() * 10)
  for (let i = 0; i < 2; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

// ─── Device detection ────────────────────────────────────────────────────────
export function getDeviceType() {
  const ua = navigator.userAgent
  if (/Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    if (/iPad|Tablet/i.test(ua)) return 'tablet'
    return 'mobile'
  }
  return 'desktop'
}

export function isMobile() {
  return getDeviceType() === 'mobile'
}

export function isTablet() {
  return getDeviceType() === 'tablet'
}
