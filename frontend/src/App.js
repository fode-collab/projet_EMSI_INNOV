import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Home, Activity, Cpu, Camera, Droplets, Thermometer, FlaskConical, Menu, Loader2, Power, Settings, AlertTriangle, CheckCircle2, Info, ChevronRight, Share2, Download, MessageCircle, Send, X, Moon, Sun, Plus, MapPin, ChevronDown } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { jsPDF } from "jspdf";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Données fictives pour le graphique
const chartData = [
  { name: 'Lun', humidite: 45 },
  { name: 'Mar', humidite: 48 },
  { name: 'Mer', humidite: 42 },
  { name: 'Jeu', humidite: 55 },
  { name: 'Ven', humidite: 60 },
  { name: 'Sam', humidite: 58 },
  { name: 'Dim', humidite: 52 },
];

// --- Système de Traduction ---
const translations = {
  fr: {
    dashboard_title: "Dashboard Intelligence Agricole",
    dashboard_subtitle: "Surveillance et diagnostics en temps réel",
    live_monitor: "Live Monitor",
    sidebar: {
      dashboard: "Tableau de bord",
      monitor: "Moniteur Temps Réel",
      diagnostics: "Diagnostics IA",
      iot: "Contrôle IoT",
      status: "Statut Système",
      connected: "Serveur Flask Connecté"
    },
    sensors: {
      humidity: "Humidité",
      temperature: "Température",
      ph: "pH du Sol",
      npk: "Nutriments NPK",
      alert: "Attention: Seuil Critique"
    },
    charts: {
      soil_activity: "Activité du Sol",
      last_7_days: "7 derniers jours"
    },
    ai_scanner: {
      title: "Scanner de Santé IA",
      subtitle: "Analyse instantanée par vision artificielle pour détecter les pathologies végétales.",
      button: "NOUVELLE ANALYSE",
      steps: ["Téléchargement...", "Traitement IA...", "Identification...", "Finalisation..."],
      loading: "Calcul des réseaux de neurones...",
      error_title: "Erreur d'Analyse",
      retry: "Réessayer"
    },
    iot_control: {
      title: "Contrôle de l'Irrigation",
      mode: "Mode de Fonctionnement",
      manual: "MANUEL",
      auto: "AUTOMATIQUE (IA)",
      direct_command: "Commande Directe",
      start_pump: "DÉMARRER LA POMPE",
      stop_pump: "ARRÊTER LA POMPE",
      ia_managing: "L'IA gère actuellement l'arrosage.",
      pump_active: "Pompe en cours d'utilisation",
      pump_stopped: "Pompe à l'arrêt",
      auto_enabled: "Gestion intelligente activée",
      manual_enabled: "Mode manuel activé"
    },
    ml_assistants: {
      crop_title: "Recommandation de Culture",
      crop_desc: "Basé sur l'analyse multivariée (Random Forest) des nutriments et du climat.",
      crop_btn: "Lancer la Prédiction",
      fert_title: "Optimisation NPK",
      fert_desc: "Ajustement précis de la fertilisation pour maximiser le rendement.",
      fert_btn: "Calculer les Besoins",
      result_ia: "Résultat IA"
    },
    settings: {
      title: "Paramètres",
      dark_mode: "Mode Sombre",
      language: "Langue de l'interface",
      close: "Fermer"
    },
    chatbot: {
      greeting: "Bonjour ! Je suis AgriBot, votre expert agricole. Comment puis-je vous aider ?",
      online: "IA Connectée • En ligne",
      placeholder: "Posez votre question...",
      error: "Désolé, j'ai une petite panne de connexion. Réessayez ?"
    },
    crop_modal: {
      title: "Recadrer la feuille",
      subtitle: "Aidez l'IA en centrant la feuille malade.",
      cancel: "Annuler",
      validate: "Valider et Analyser"
    }
  },
  en: {
    dashboard_title: "Agricultural Intelligence Dashboard",
    dashboard_subtitle: "Real-time monitoring and diagnostics",
    live_monitor: "Live Monitor",
    sidebar: {
      dashboard: "Dashboard",
      monitor: "Real-time Monitor",
      diagnostics: "AI Diagnostics",
      iot: "IoT Control",
      status: "System Status",
      connected: "Flask Server Connected"
    },
    sensors: {
      humidity: "Humidity",
      temperature: "Temperature",
      ph: "Soil pH",
      npk: "NPK Nutrients",
      alert: "Warning: Critical Threshold"
    },
    charts: {
      soil_activity: "Soil Activity",
      last_7_days: "Last 7 days"
    },
    ai_scanner: {
      title: "AI Health Scanner",
      subtitle: "Instant computer vision analysis to detect plant pathologies.",
      button: "NEW ANALYSIS",
      steps: ["Uploading...", "AI Processing...", "Identification...", "Finalizing..."],
      loading: "Neural network calculation...",
      error_title: "Analysis Error",
      retry: "Retry"
    },
    iot_control: {
      title: "Irrigation Control",
      mode: "Operating Mode",
      manual: "MANUAL",
      auto: "AUTOMATIC (AI)",
      direct_command: "Direct Command",
      start_pump: "START PUMP",
      stop_pump: "STOP PUMP",
      ia_managing: "AI is currently managing irrigation.",
      pump_active: "Pump in use",
      pump_stopped: "Pump stopped",
      auto_enabled: "Smart management enabled",
      manual_enabled: "Manual mode enabled"
    },
    ml_assistants: {
      crop_title: "Crop Recommendation",
      crop_desc: "Based on multivariate analysis (Random Forest) of nutrients and climate.",
      crop_btn: "Run Prediction",
      fert_title: "NPK Optimization",
      fert_desc: "Precise fertilizer adjustment to maximize yield.",
      fert_btn: "Calculate Needs",
      result_ia: "AI Result"
    },
    settings: {
      title: "Settings",
      dark_mode: "Dark Mode",
      language: "Interface Language",
      close: "Close"
    },
    chatbot: {
      greeting: "Hello! I am AgriBot, your agricultural expert. How can I help you?",
      online: "AI Connected • Online",
      placeholder: "Ask your question...",
      error: "Sorry, I have a connection problem. Try again?"
    },
    crop_modal: {
      title: "Crop leaf",
      subtitle: "Help the AI by centering the diseased leaf.",
      cancel: "Cancel",
      validate: "Validate & Analyze"
    }
  },
  ar: {
    dashboard_title: "لوحة تحكم الذكاء الزراعي",
    dashboard_subtitle: "المراقبة والتشخيص في الوقت الفعلي",
    live_monitor: "مراقبة مباشرة",
    sidebar: {
      dashboard: "لوحة التحكم",
      monitor: "المراقب المباشر",
      diagnostics: "تشخيصات الذكاء الاصطناعي",
      iot: "التحكم في إنترنت الأشياء",
      status: "حالة النظام",
      connected: "خادم Flask متصل"
    },
    sensors: {
      humidity: "الرطوبة",
      temperature: "الحرارة",
      ph: "حموضة التربة",
      npk: "المغذيات NPK",
      alert: "تحذير: عتبة حرجة"
    },
    charts: {
      soil_activity: "نشاط التربة",
      last_7_days: "آخر 7 أيام"
    },
    ai_scanner: {
      title: "ماسح الصحة بالذكاء الاصطناعي",
      subtitle: "تحليل فوري عبر الرؤية الحاسوبية للكشف عن أمراض النبات.",
      button: "تحليل جديد",
      steps: ["جاري الرفع...", "معالجة الذكاء الاصطناعي...", "تحديد الأعراض...", "اللمسات الأخيرة..."],
      loading: "جاري حساب الشبكات العصبية...",
      error_title: "خطأ في التحليل",
      retry: "إعادة المحاولة"
    },
    iot_control: {
      title: "التحكم في الري",
      mode: "وضع التشغيل",
      manual: "يدوي",
      auto: "تلقائي (ذكاء اصطناعي)",
      direct_command: "أمر مباشر",
      start_pump: "تشغيل المضخة",
      stop_pump: "إيقاف المضخة",
      ia_managing: "الذكاء الاصطناعي يدير الري حالياً.",
      pump_active: "المضخة قيد التشغيل",
      pump_stopped: "المضخة متوقفة",
      auto_enabled: "الإدارة الذكية مفعلة",
      manual_enabled: "الوضع اليدوي مفعل"
    },
    ml_assistants: {
      crop_title: "توصية المحاصيل",
      crop_desc: "بناءً على التحليل متعدد المتغيرات للمغذيات والمناخ.",
      crop_btn: "تشغيل التنبؤ",
      fert_title: "تحسين NPK",
      fert_desc: "تعديل دقيق للأسمدة لزيادة الإنتاج.",
      fert_btn: "حساب الاحتياجات",
      result_ia: "نتيجة الذكاء الاصطناعي"
    },
    settings: {
      title: "الإعدادات",
      dark_mode: "الوضع الداكن",
      language: "لغة الواجهة",
      close: "إغلاق"
    },
    chatbot: {
      greeting: "مرحباً! أنا AgriBot، خبيرك الزراعي. كيف يمكنني مساعدتك؟",
      online: "متصل بالذكاء الاصطناعي • نشط",
      placeholder: "اطرح سؤالك...",
      error: "عذراً، حدث خطأ في الاتصال. حاول مرة أخرى؟"
    },
    crop_modal: {
      title: "قص الورقة",
      subtitle: "ساعد الذكاء الاصطناعي بتركيز الورقة المصابة.",
      cancel: "إلغاء",
      validate: "تأكيد وتحليل"
    }
  }
};

function App() {
  // --- États persistants (localStorage) ---
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('agri_darkMode') === 'true';
  });
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('agri_language') || 'fr';
  });

  const t = translations[language];

  const [sensorsData, setSensorsData] = useState({
    humidite: '--',
    temperature: '--',
    ph: '--',
    N: '--',
    P: '--',
    K: '--',
    rainfall: '--'
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [pumpState, setPumpState] = useState({ isActive: false, mode: 'manuel' });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const fileInputRef = useRef(null);

  // Appliquer le mode sombre et la langue
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('agri_darkMode', darkMode);
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('agri_language', language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  // États pour le recadrage (Crop)
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);
  const imgRef = useRef(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);

  // Nouveaux états pour le ML
  const [cropRecommendation, setCropRecommendation] = useState(null);
  const [isLoadingCrop, setIsLoadingCrop] = useState(false);
  const [fertilizerRecommendation, setFertilizerRecommendation] = useState(null);
  const [isLoadingFertilizer, setIsLoadingFertilizer] = useState(false);
  
  const [analysisHistory, setAnalysisHistory] = useState(() => {
    const saved = localStorage.getItem('agri_analysis_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Gestion des Zones
  const [zones, setZones] = useState(() => {
    const saved = localStorage.getItem('agri_zones');
    if (saved) return JSON.parse(saved);
    return [{
      id: 'default',
      name: 'Ferme Principale',
      area: '12 ha',
      soilType: 'Argilo-limoneux',
      activeCrop: 'Blé',
      sensorsData: { humidite: 45, temperature: 24, ph: 6.8, N: 40, P: 30, K: 50, rainfall: 12 }
    }];
  });
  const [activeZoneId, setActiveZoneId] = useState(() => {
    const saved = localStorage.getItem('agri_active_zone_id');
    return saved || 'default';
  });

  // Sauvegarder les zones
  useEffect(() => {
    localStorage.setItem('agri_zones', JSON.stringify(zones));
    localStorage.setItem('agri_active_zone_id', activeZoneId);
  }, [zones, activeZoneId]);

  const activeZone = zones.find(z => z.id === activeZoneId) || zones[0];

  // Sauvegarder l'historique des analyses
  useEffect(() => {
    localStorage.setItem('agri_analysis_history', JSON.stringify(analysisHistory));
  }, [analysisHistory]);
  
  // États pour le Chatbot Multi-Sessions
  const [activeView, setActiveView] = useState('dashboard');
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('agribot_sessions');
    if (saved) return JSON.parse(saved);
    return [{
      id: Date.now(),
      title: 'Nouvelle Discussion',
      messages: [{ role: 'bot', text: 'Bonjour ! Je suis AgriBot, votre expert agricole. Comment puis-je vous aider ?' }]
    }];
  });
  const [currentSessionId, setCurrentSessionId] = useState(() => {
    const saved = localStorage.getItem('agribot_sessions');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed[0].id;
    }
    return sessions[0].id;
  });
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const pumpStateRef = useRef(pumpState);

  // Synchroniser le Ref avec l'état
  useEffect(() => {
    pumpStateRef.current = pumpState;
  }, [pumpState]);

  // Sauvegarder les sessions
  useEffect(() => {
    localStorage.setItem('agribot_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0];
  const chatMessages = currentSession.messages;

  const handleNewChat = () => {
    const newSession = {
      id: Date.now(),
      title: 'Nouvelle Discussion',
      messages: [{ role: 'bot', text: 'Bonjour ! Je suis AgriBot, votre expert agricole. Comment puis-je vous aider ?' }]
    };
    setSessions([newSession, ...sessions]);
    setCurrentSessionId(newSession.id);
    setActiveView('chat');
  };

  const handleDeleteChat = (id, e) => {
    e.stopPropagation();
    const filtered = sessions.filter(s => s.id !== id);
    if (filtered.length === 0) {
      handleNewChat();
    } else {
      setSessions(filtered);
      if (currentSessionId === id) {
        setCurrentSessionId(filtered[0].id);
      }
    }
  };

  const analysisSteps = [
    "Téléchargement de l'image...",
    "Traitement par l'IA...",
    "Identification des symptômes...",
    "Finalisation du diagnostic..."
  ];

  const togglePump = async (key, value) => {
    try {
      const newState = { ...pumpState, [key]: value };
      const response = await axios.post('http://127.0.0.1:5000/api/pump/toggle', newState);
      if (response.data) {
        setPumpState(response.data.state);
      }
    } catch (error) {
      console.error("Erreur lors du contrôle de la pompe :", error);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setImageToCrop(imageUrl);
      setShowCropModal(true);
      
      // Réinitialiser les états
      setAnalysisResult(null);
      setAnalysisStep(0);
      setCrop(undefined);
      setSelectedImage(null);
    }
    // Réinitialiser l'input pour permettre de resélectionner le même fichier
    event.target.value = null;
  };

  const onImageLoad = (e) => {
    const { width, height } = e.currentTarget;
    const initialCrop = centerCrop(
      makeAspectCrop(
        { unit: '%', width: 90 },
        1,
        width,
        height
      ),
      width,
      height
    );
    setCrop(initialCrop);
  };

  const handleCropComplete = async () => {
    if (!completedCrop || !imgRef.current) return;
    
    const canvas = document.createElement('canvas');
    const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
    const scaleY = imgRef.current.naturalHeight / imgRef.current.height;
    
    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;
    const ctx = canvas.getContext('2d');
    
    ctx.drawImage(
      imgRef.current,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width,
      completedCrop.height
    );
    
    const base64Image = canvas.toDataURL('image/jpeg');
    setSelectedImage(base64Image);
    setShowCropModal(false);
    
    // Convertir en fichier pour l'envoi
    const res = await fetch(base64Image);
    const blob = await res.blob();
    const file = new File([blob], "cropped_leaf.jpg", { type: "image/jpeg" });
    
    processUpload(file, base64Image);
  };

  const processUpload = async (file, base64Image) => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setAnalysisStep(0);

    const stepInterval = setInterval(() => {
      setAnalysisStep(prev => (prev < 3 ? prev + 1 : prev));
    }, 800);

    const formData = new FormData();
    formData.append('image', file);
    formData.append('farmer_id', '1');

    try {
      const response = await axios.post('http://127.0.0.1:5000/upload_image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data && response.data.analyse) {
        const result = response.data.analyse;
        setAnalysisResult(result);
        
        // Ajouter à l'historique
        if (result.success !== false) {
          const historyItem = {
            id: Date.now(),
            date: new Date().toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
            image: base64Image,
            result: result
          };
          setAnalysisHistory(prev => [historyItem, ...prev]);
        }
      }
    } catch (error) {
      console.error("Erreur d'analyse IA:", error);
      setAnalysisResult({
        success: false,
        message: "Erreur lors de la communication avec le serveur Flask. Vérifiez qu'il est bien démarré."
      });
    } finally {
      clearInterval(stepInterval);
      setIsAnalyzing(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!analysisResult) return;
    
    const doc = new jsPDF();
    
    // Titre
    doc.setFontSize(22);
    doc.setTextColor(16, 185, 129); // Emerald 500
    doc.text("AgriNature - Rapport de Diagnostic", 20, 20);
    
    // Image
    if (selectedImage) {
      // On utilise l'image recadrée (qui est en base64)
      doc.addImage(selectedImage, 'JPEG', 20, 30, 80, 80);
    }
    
    // Informations
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42); // Slate 900
    doc.text(`Plante : ${analysisResult.plante}`, 110, 40);
    
    doc.setFontSize(12);
    doc.text(`Statut : ${analysisResult.is_healthy ? 'Saine' : 'Malade'}`, 110, 50);
    if (!analysisResult.is_healthy) {
      doc.text(`Maladie : ${analysisResult.maladie}`, 110, 60);
    }
    doc.text(`Confiance IA : ${analysisResult.score_confiance}%`, 110, 70);
    
    // Description
    doc.setFontSize(14);
    doc.setTextColor(16, 185, 129);
    doc.text("Description Pathologique", 20, 130);
    
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105); // Slate 600
    const splitDescription = doc.splitTextToSize(analysisResult.description, 170);
    doc.text(splitDescription, 20, 140);
    
    // Solutions
    const nextY = 140 + (splitDescription.length * 6) + 10;
    doc.setFontSize(14);
    doc.setTextColor(16, 185, 129);
    doc.text("Protocole de Traitement", 20, nextY);
    
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    let solY = nextY + 10;
    if (analysisResult.solutions) {
      analysisResult.solutions.forEach((sol) => {
        const splitSol = doc.splitTextToSize(`• ${sol}`, 170);
        doc.text(splitSol, 20, solY);
        solY += splitSol.length * 6;
      });
    }
    
    doc.save(`Rapport_AgriNature_${analysisResult.plante.replace(/\s+/g, '_')}.pdf`);
  };

  const handleShare = async () => {
    if (!analysisResult) return;
    
    const textToShare = `🌾 Diagnostic AgriNature 🌾\n\n` +
      `🌱 Plante : ${analysisResult.plante}\n` +
      `🩺 Statut : ${analysisResult.is_healthy ? 'Saine ✅' : 'Malade ⚠️'}\n` +
      `${!analysisResult.is_healthy ? `🦠 Maladie : ${analysisResult.maladie}\n` : ''}` +
      `🤖 Confiance IA : ${analysisResult.score_confiance}%\n\n` +
      `📝 Description :\n${analysisResult.description}\n\n` +
      `💊 Solutions :\n${analysisResult.solutions ? analysisResult.solutions.map(s => `• ${s}`).join('\n') : 'Aucune'}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Rapport de Diagnostic AgriNature',
          text: textToShare,
        });
      } catch (err) {
        console.log('Partage annulé ou erreur:', err);
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(textToShare);
      alert('Rapport complet copié dans le presse-papiers ! Vous pouvez maintenant le coller (Ctrl+V) où vous le souhaitez.');
    }
  };

  const handleRecommendCrop = async () => {
    setIsLoadingCrop(true);
    try {
      const response = await axios.post('http://127.0.0.1:5000/api/recommend/crop', {
        N: sensorsData.N !== '--' ? sensorsData.N : 90,
        P: sensorsData.P !== '--' ? sensorsData.P : 42,
        K: sensorsData.K !== '--' ? sensorsData.K : 43,
        temperature: sensorsData.temperature !== '--' ? sensorsData.temperature : 25,
        humidity: sensorsData.humidite !== '--' ? sensorsData.humidite : 80,
        ph: sensorsData.ph !== '--' ? sensorsData.ph : 6.5,
        rainfall: sensorsData.rainfall !== '--' ? sensorsData.rainfall : 200
      });
      setCropRecommendation(response.data.culture_recommandee);
    } catch (error) {
      console.error("Erreur de recommandation de culture:", error);
    } finally {
      setIsLoadingCrop(false);
    }
  };

  const handleRecommendFertilizer = async () => {
    setIsLoadingFertilizer(true);
    try {
      const response = await axios.post('http://127.0.0.1:5000/api/recommend/fertilizer', {
        culture: cropRecommendation || 'rice',
        N: sensorsData.N !== '--' ? sensorsData.N : 90,
        P: sensorsData.P !== '--' ? sensorsData.P : 42,
        K: sensorsData.K !== '--' ? sensorsData.K : 43
      });
      setFertilizerRecommendation(response.data.recommandations);
    } catch (error) {
      console.error("Erreur de recommandation d'engrais:", error);
    } finally {
      setIsLoadingFertilizer(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userText = inputMessage;
    const userMsg = { role: 'user', text: userText };
    
    // Mettre à jour les messages de la session actuelle
    const updatedSessions = sessions.map(s => {
      if (s.id === currentSessionId) {
        // Si c'est le premier message de l'utilisateur, on met à jour le titre
        const newTitle = s.messages.length === 1 ? userText.substring(0, 30) + (userText.length > 30 ? '...' : '') : s.title;
        return { ...s, title: newTitle, messages: [...s.messages, userMsg] };
      }
      return s;
    });
    
    setSessions(updatedSessions);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await axios.post('http://127.0.0.1:5000/api/chat', { message: userText });
      const botMsg = { role: 'bot', text: response.data.response };
      
      setSessions(prev => prev.map(s => 
        s.id === currentSessionId ? { ...s, messages: [...s.messages, botMsg] } : s
      ));
    } catch (error) {
      const errorMsg = { role: 'bot', text: "Désolé, j'ai une petite panne de connexion. Réessayez ?" };
      setSessions(prev => prev.map(s => 
        s.id === currentSessionId ? { ...s, messages: [...s.messages, errorMsg] } : s
      ));
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    if (activeZone) {
      setSensorsData(activeZone.sensorsData);
      // On ne réinitialise pas pumpState ici car la pompe est globale (un seul kit)
    }
  }, [activeZoneId]);

  useEffect(() => {
    const fetchSensorsData = async () => {
      // 1. Mettre à jour les zones simulées et synchroniser l'état local
      setZones(prevZones => {
        const nextZones = prevZones.map(z => {
          if (z.id === 'default') return z;
          const currentData = z.sensorsData || { humidite: 50, temperature: 25, ph: 6.5, N: 50, P: 40, K: 40 };
          
          // Utilisation du Ref pour avoir l'état RÉEL de la pompe dans l'intervalle
          const isPumpOn = pumpStateRef.current.isActive;
          const humChange = isPumpOn ? (8 + Math.random() * 4) : (-3 - Math.random() * 2);
          
          return {
            ...z,
            sensorsData: {
              ...currentData,
              humidite: Math.max(5, Math.min(95, (currentData.humidite || 50) + humChange)),
              temperature: Math.max(15, Math.min(40, (currentData.temperature || 25) + (Math.random() * 2 - 1))),
              ph: Math.max(5.5, Math.min(8.5, (currentData.ph || 6.5) + (Math.random() * 0.1 - 0.05))),
              N: Math.max(10, (currentData.N || 50) + Math.floor(Math.random() * 4 - 2)),
              P: Math.max(10, (currentData.P || 40) + Math.floor(Math.random() * 4 - 2)),
              K: Math.max(10, (currentData.K || 40) + Math.floor(Math.random() * 4 - 2)),
            }
          };
        });

        // Mise à jour immédiate de l'affichage pour la zone simulée active
        if (activeZoneId !== 'default') {
          const active = nextZones.find(z => z.id === activeZoneId);
          if (active) setSensorsData(active.sensorsData);
        }

        return nextZones;
      });

      // 2. Récupérer les données réelles pour la zone par défaut
      try {
        const [sensorsRes, pumpRes] = await Promise.all([
          axios.get('http://127.0.0.1:5000/api/sensors'),
          axios.get('http://127.0.0.1:5000/api/pump')
        ]);

        if (sensorsRes.data) {
          if (activeZoneId === 'default') {
            const cleanData = {
              humidite: sensorsRes.data.humidite,
              temperature: sensorsRes.data.temperature,
              ph: sensorsRes.data.ph || 6.5,
              N: sensorsRes.data.N || 80,
              P: sensorsRes.data.P || 40,
              K: sensorsRes.data.K || 40,
              rainfall: sensorsRes.data.rainfall || 0
            };
            setSensorsData(cleanData);
            setPumpState(pumpRes.data || pumpState);
          }
          
          setZones(prev => prev.map(z => 
            z.id === 'default' ? { ...z, sensorsData: sensorsRes.data } : z
          ));
        }
      } catch (error) {
<<<<<<< HEAD
        console.error("Erreur capteurs: ", error);
        // Fallback data
        setSensorsData({ humidite: 52, temperature: 24, ph: 6.5, N: 80, P: 40, K: 40, rainfall: 200 });
=======
        if (activeZoneId === 'default') {
          setSensorsData(prev => ({ ...prev, humidite: 45 }));
        }
>>>>>>> 7ad671e (Mise à jour AgriNature : Gestion Multi-Zones et Optimisation IoT)
      }
    };

    fetchSensorsData();
    const interval = setInterval(fetchSensorsData, 1000);
    return () => clearInterval(interval);
  }, [activeZoneId]);

  // Logique d'Irrigation Automatique Intelligente (Séparée pour plus de réactivité)
  useEffect(() => {
    if (pumpState.mode === 'auto') {
      const humidity = parseFloat(sensorsData.humidite);
      if (!isNaN(humidity)) {
        // SEUILS DE TEST : On allume si < 48%, on arrête si > 55%
        if (humidity < 48 && !pumpState.isActive) {
          console.log("Auto-Irrigation: Démarrage (Humidité < 48%)");
          togglePump('isActive', true);
        } else if (humidity > 55 && pumpState.isActive) {
          console.log("Auto-Irrigation: Arrêt (Humidité > 55%)");
          togglePump('isActive', false);
        }
      }
    }
  }, [sensorsData.humidite, pumpState.mode, pumpState.isActive]);

  return (
    <div className={`flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans overflow-hidden ${language === 'ar' ? 'font-arabic' : ''}`}>
      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[32px] p-8 shadow-2xl border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                  <Settings className="text-emerald-500" />
                  {t.settings.title}
                </h3>
                <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                  <X size={24} className="text-slate-400" />
                </button>
              </div>

              <div className="space-y-8">
                {/* Dark Mode Toggle */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-xl text-slate-600 dark:text-slate-300">
                      {darkMode ? <Moon size={20} /> : <Sun size={20} />}
                    </div>
                    <span className="font-bold">{t.settings.dark_mode}</span>
                  </div>
                  <button
                    onClick={() => setDarkMode(!darkMode)}
                    className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 flex items-center ${darkMode ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <motion.div
                      animate={{ x: darkMode ? 24 : 0 }}
                      className="w-6 h-6 bg-white rounded-full shadow-md"
                    />
                  </button>
                </div>

                {/* Language Selector */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                    <Activity size={20} />
                    <span className="font-bold">{t.settings.language}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'fr', label: 'Français' },
                      { id: 'en', label: 'English' },
                      { id: 'ar', label: 'العربية' }
                    ].map((lang) => (
                      <button
                        key={lang.id}
                        onClick={() => setLanguage(lang.id)}
                        className={`py-2 rounded-xl text-xs font-black transition-all ${language === lang.id ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'}`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowSettings(false)}
                className="w-full mt-10 bg-slate-900 dark:bg-white dark:text-slate-900 text-white py-4 rounded-2xl font-black text-sm hover:opacity-90 transition-opacity"
              >
                {t.settings.close}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Mobile Menu Button */}
      <div className="md:hidden absolute top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 bg-emerald-600 text-white rounded-xl shadow-lg"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 transition-transform duration-300 ease-in-out
        fixed md:static inset-y-0 ${language === 'ar' ? 'right-0' : 'left-0'} z-40 w-72 bg-slate-900 text-white flex flex-col
        shadow-2xl border-r border-slate-800
      `}>
        <div className="p-8 text-center bg-slate-900">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-black tracking-tighter flex items-center justify-center gap-2"
          >
            <div className="bg-emerald-500 p-2 rounded-lg shadow-lg shadow-emerald-500/20">
              <Droplets size={24} className="text-white" />
            </div>
            <span>AGRI<span className="text-emerald-400">NATURE</span></span>
          </motion.h1>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          {[
<<<<<<< HEAD
            { id: 'dashboard', icon: Home, label: t.sidebar.dashboard, active: true },
            { id: 'capteurs', icon: Activity, label: t.sidebar.monitor },
            { id: 'analyses', icon: Cpu, label: t.sidebar.diagnostics },
            { id: 'iot', icon: Droplets, label: t.sidebar.iot }
=======
            { id: 'dashboard', icon: Home, label: 'Tableau de bord' },
            { id: 'zones', icon: MapPin, label: 'Gestion des Zones' },
            { id: 'history', icon: Activity, label: 'Historique Analyses' },
            { id: 'chat', icon: MessageCircle, label: 'AgriBot Expert' },
            { id: 'capteurs', icon: Activity, label: 'Moniteur Temps Réel' },
            { id: 'analyses', icon: Cpu, label: 'Diagnostics IA' },
            { id: 'iot', icon: Droplets, label: 'Contrôle IoT' }
>>>>>>> 7ad671e (Mise à jour AgriNature : Gestion Multi-Zones et Optimisation IoT)
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveView(item.id === 'chat' ? 'chat' : item.id === 'history' ? 'history' : item.id === 'zones' ? 'zones' : 'dashboard');
                if (item.id !== 'chat' && item.id !== 'history' && item.id !== 'zones' && item.id !== 'dashboard') {
                  const el = document.getElementById(item.id);
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group ${
                (activeView === item.id || (activeView === 'dashboard' && item.id === 'dashboard')) 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={20} className={(activeView === item.id || (activeView === 'dashboard' && item.id === 'dashboard')) ? 'text-white' : 'group-hover:text-emerald-400'} />
              <span className="font-semibold text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 mt-auto">
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-2">{t.sidebar.status}</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-300">{t.sidebar.connected}</span>
            </div>
          </div>
          <p className="mt-6 text-[10px] text-slate-600 text-center uppercase tracking-widest font-bold">
            © 2026 EMSI INNOV • COMPETITION EDITION
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto scroll-smooth">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30 px-8 py-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {activeView === 'chat' ? (t.sidebar.diagnostics) : 
                 activeView === 'history' ? (t.sidebar.monitor) : 
                 activeView === 'zones' ? (t.sidebar.dashboard) : 
                 t.dashboard_title}
              </h2>
              <p className="text-sm text-slate-500">
                {activeView === 'dashboard' ? `${t.dashboard_subtitle} : ${activeZone.name}` : t.dashboard_subtitle}
              </p>
            </div>

            {/* Zone Selector (Quick Switch) */}
            {activeView === 'dashboard' && (
              <div className="hidden lg:flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="bg-emerald-600 text-white p-2 rounded-xl">
                  <MapPin size={16} />
                </div>
                <select
                  value={activeZoneId}
                  onChange={(e) => setActiveZoneId(e.target.value)}
                  className="bg-transparent border-none text-sm font-black text-slate-700 dark:text-slate-200 focus:ring-0 cursor-pointer pr-8"
                >
                  {zones.map(z => (
                    <option key={z.id} value={z.id} className="dark:bg-slate-900">{z.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Quick Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            >
              {darkMode ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            >
              <Settings size={20} />
            </button>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 mx-2"></div>
            <div className="bg-emerald-50 dark:bg-emerald-900/30 px-4 py-2 rounded-full flex items-center gap-2 border border-emerald-100 dark:border-emerald-800">
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-tighter">{t.live_monitor}</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>
          </div>
        </header>

<<<<<<< HEAD
        <div className="p-8 space-y-8">

          {/* Sensors Grid */}
          <div id="capteurs" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <SensorCard
              icon={Droplets}
              label={t.sensors.humidity}
              value={sensorsData.humidite}
              unit="%"
              color="blue"
              alert={sensorsData.humidite < 40 && sensorsData.humidite !== '--'}
              t={t}
            />
            <SensorCard
              icon={Thermometer}
              label={t.sensors.temperature}
              value={sensorsData.temperature}
              unit="°C"
              color="orange"
              alert={sensorsData.temperature > 35 && sensorsData.temperature !== '--'}
              t={t}
            />
            <SensorCard icon={FlaskConical} label={t.sensors.ph} value={sensorsData.ph} unit="" color="purple" t={t} />
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-xl transition-all duration-300">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{t.sensors.npk}</p>
              <div className="flex justify-between items-end h-16">
                {[
                  { l: 'N', v: sensorsData.N, c: 'bg-indigo-500' },
                  { l: 'P', v: sensorsData.P, c: 'bg-emerald-500' },
                  { l: 'K', v: sensorsData.K, c: 'bg-amber-500' }
                ].map((n, i) => (
                  <div key={i} className="flex flex-col items-center gap-2 w-full">
                    <div className="text-[10px] font-bold text-slate-400">{n.l}</div>
                    <div className="w-8 bg-slate-100 rounded-full relative overflow-hidden" style={{ height: '40px' }}>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.min(100, (n.v / 150) * 100)}%` }}
                        className={`absolute bottom-0 left-0 right-0 ${n.c}`}
                      />
                    </div>
                    <div className="text-xs font-black text-slate-700">{n.v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
            {/* Chart Section */}
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 lg:col-span-2">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.charts.soil_activity}</h3>
                <div className="flex gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-100 dark:border-slate-700">{t.charts.last_7_days}</span>
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <defs>
                      <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                    <Line type="monotone" dataKey="humidite" stroke="#10b981" strokeWidth={4} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI Image Analysis Zone */}
            <div id="analyses" className="relative group rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 hover:scale-[1.02]">
              <div className="absolute inset-0 bg-slate-900">
                <img
                  src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
                  alt="Agriculture Background"
                  className="w-full h-full object-cover opacity-30 mix-blend-overlay"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/90 to-slate-900/95"></div>
              </div>

              <div className="relative z-10 h-full p-8 flex flex-col items-center justify-center text-center text-white">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center mb-6 border border-white/20 shadow-2xl"
                >
                  <Camera size={40} className="text-emerald-100" />
                </motion.div>

                <h3 className="text-2xl font-black mb-3 tracking-tight">{t.ai_scanner.title}</h3>
                <p className="text-emerald-100/70 text-sm mb-10 leading-relaxed max-w-[200px]">
                  {t.ai_scanner.subtitle}
                </p>

                <button
                  onClick={() => fileInputRef.current.click()}
                  className="w-full bg-white text-emerald-800 font-black px-8 py-4 rounded-2xl shadow-xl hover:bg-emerald-50 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  <Camera size={20} />
                  {t.ai_scanner.button}
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="image/*"
                />
              </div>
            </div>
          </div>

          {/* Analysis Results Display */}
          <AnimatePresence mode="wait">
            {selectedImage && (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-[40px] p-10 shadow-2xl border border-slate-200 relative overflow-hidden"
              >
                <div className="flex flex-col lg:flex-row gap-12">
                  {/* Image Preview with Scanning Animation */}
                  <div className="w-full lg:w-[400px] relative">
                    <div className="rounded-[32px] overflow-hidden border-8 border-slate-100 shadow-inner h-[400px] bg-slate-50 relative group">
                      <img src={selectedImage} alt="Analyse" className="w-full h-full object-cover" />

                      {isAnalyzing && (
                        <>
                          <motion.div
                            initial={{ top: '0%' }}
                            animate={{ top: '100%' }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                            className="absolute left-0 right-0 h-1 bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.8)] z-20"
                          />
                          <div className="absolute inset-0 bg-emerald-500/10 backdrop-blur-[2px] z-10 animate-pulse"></div>
                        </>
                      )}
=======
        {activeView === 'dashboard' ? (
          <div className="p-8 space-y-8">
            {/* ... Sensors Grid, Chart, Scanner, ML Assistants ... */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-emerald-900 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between border border-emerald-800">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-white/10 p-2 rounded-xl"><MapPin size={20} /></div>
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Zone Active</span>
                </div>
                <div>
                  <h3 className="text-xl font-black truncate">{activeZone.name}</h3>
                  <p className="text-[10px] font-bold text-emerald-400 mt-1">{activeZone.area} • {activeZone.soilType}</p>
                </div>
              </div>
              <SensorCard
                icon={Droplets}
                label="Humidité"
                value={typeof sensorsData.humidite === 'number' ? sensorsData.humidite.toFixed(1) : sensorsData.humidite}
                unit="%"
                color="blue"
                alert={sensorsData.humidite <= 15 && sensorsData.humidite !== '--'}
              />
              <SensorCard
                icon={Thermometer}
                label="Température"
                value={typeof sensorsData.temperature === 'number' ? sensorsData.temperature.toFixed(1) : sensorsData.temperature}
                unit="°C"
                color="orange"
                alert={sensorsData.temperature > 35 && sensorsData.temperature !== '--'}
              />
              <SensorCard icon={FlaskConical} label="pH du Sol" value={typeof sensorsData.ph === 'number' ? sensorsData.ph.toFixed(1) : sensorsData.ph} unit="" color="purple" />
              
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 hover:shadow-xl transition-all duration-300">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Nutriments NPK</p>
                <div className="flex justify-between items-end h-12">
                  {[
                    { l: 'N', v: sensorsData.N, c: 'bg-indigo-500' },
                    { l: 'P', v: sensorsData.P, c: 'bg-emerald-500' },
                    { l: 'K', v: sensorsData.K, c: 'bg-amber-500' }
                  ].map((n, i) => (
                    <div key={i} className="flex flex-col items-center gap-1 w-full">
                      <div className="w-6 bg-slate-100 rounded-full relative overflow-hidden" style={{ height: '30px' }}>
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${Math.min(100, (n.v / 150) * 100)}%` }}
                          className={`absolute bottom-0 left-0 right-0 ${n.c}`}
                        />
                      </div>
                      <div className="text-[10px] font-black text-slate-700">{n.v}</div>
>>>>>>> 7ad671e (Mise à jour AgriNature : Gestion Multi-Zones et Optimisation IoT)
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
              {/* Chart Section */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 lg:col-span-2">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-lg font-bold text-slate-900">Activité du Sol</h3>
                  <div className="flex gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">7 derniers jours</span>
                  </div>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <defs>
                        <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                        itemStyle={{ fontWeight: 'bold' }}
                      />
                      <Line type="monotone" dataKey="humidite" stroke="#10b981" strokeWidth={4} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* AI Image Analysis Zone */}
              <div id="analyses" className="relative group rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 hover:scale-[1.02]">
                <div className="absolute inset-0 bg-slate-900">
                  <img
                    src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
                    alt="Agriculture Background"
                    className="w-full h-full object-cover opacity-30 mix-blend-overlay"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/90 to-slate-900/95"></div>
                </div>

                <div className="relative z-10 h-full p-8 flex flex-col items-center justify-center text-center text-white">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center mb-6 border border-white/20 shadow-2xl"
                  >
                    <Camera size={40} className="text-emerald-100" />
                  </motion.div>

                  <h3 className="text-2xl font-black mb-3 tracking-tight">Scanner de Santé IA</h3>
                  <p className="text-emerald-100/70 text-sm mb-10 leading-relaxed max-w-[200px]">
                    Analyse instantanée par vision artificielle pour détecter les pathologies végétales.
                  </p>

                  <button
                    onClick={() => fileInputRef.current.click()}
                    className="w-full bg-white text-emerald-800 font-black px-8 py-4 rounded-2xl shadow-xl hover:bg-emerald-50 active:scale-95 transition-all flex items-center justify-center gap-3"
                  >
                    <Camera size={20} />
                    NOUVELLE ANALYSE
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                    accept="image/*"
                  />
                </div>
              </div>
            </div>

            {/* Analysis Results Display */}
            <AnimatePresence mode="wait">
              {selectedImage && (
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white rounded-[40px] p-10 shadow-2xl border border-slate-200 relative overflow-hidden"
                >
                  <div className="flex flex-col lg:flex-row gap-12">
                    {/* Image Preview with Scanning Animation */}
                    <div className="w-full lg:w-[400px] relative">
                      <div className="rounded-[32px] overflow-hidden border-8 border-slate-100 shadow-inner h-[400px] bg-slate-50 relative group">
                        <img src={selectedImage} alt="Analyse" className="w-full h-full object-cover" />

                        {isAnalyzing && (
                          <>
                            <motion.div
                              initial={{ top: '0%' }}
                              animate={{ top: '100%' }}
                              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                              className="absolute left-0 right-0 h-1 bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.8)] z-20"
                            />
                            <div className="absolute inset-0 bg-emerald-500/10 backdrop-blur-[2px] z-10 animate-pulse"></div>
                          </>
                        )}
                      </div>

                      <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-3xl shadow-xl border border-slate-100 flex items-center gap-3">
                        <div className="bg-emerald-500 p-2 rounded-xl"><CheckCircle2 size={24} className="text-white" /></div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Image traitée</p>
                          <p className="text-xs font-black text-slate-700">Source: Mobile Upload</p>
                        </div>
                      </div>
                    </div>

                    {/* Results Side */}
                    <div className="flex-1 flex flex-col">
                      {isAnalyzing ? (
                        <div className="flex flex-col items-center justify-center h-full space-y-8 py-10">
                          <div className="relative">
                            <Loader2 className="animate-spin text-emerald-500" size={80} strokeWidth={1} />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-xl font-black text-emerald-600">{analysisStep + 1}</span>
                            </div>
                          </div>
                          <div className="text-center space-y-2">
                            <h4 className="text-2xl font-black text-slate-900 tracking-tight">{analysisSteps[analysisStep]}</h4>
                            <p className="text-slate-500 font-medium animate-pulse italic">Calcul des réseaux de neurones en cours...</p>
                          </div>
                        </div>
                      ) : analysisResult ? (
                        analysisResult.success === false ? (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="h-full flex flex-col items-center justify-center p-8 text-center"
                          >
                            <AlertTriangle size={64} className="text-rose-500 mb-6" />
                            <h3 className="text-2xl font-black text-slate-900 mb-4">Erreur d'Analyse</h3>
                            <p className="text-slate-600 font-medium mb-6">{analysisResult.message}</p>
                            <button onClick={() => setSelectedImage(null)} className="px-6 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-slate-700 transition-colors">Réessayer</button>
                          </motion.div>
                        ) : (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="h-full flex flex-col"
                        >
                          <div className="flex items-start justify-between mb-8">
                            <div>
                              <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border-2 mb-4 ${analysisResult.is_healthy ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                                {analysisResult.is_healthy ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                                {analysisResult.plante} • {analysisResult.is_healthy ? (language === 'ar' ? 'سليم' : 'Saine') : (language === 'ar' ? 'مريض' : 'Malade')}
                              </span>
                              <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter leading-tight">
                                {analysisResult.is_healthy ? (language === 'ar' ? `ورقة ${analysisResult.plante} سليمة` : `Feuille de ${analysisResult.plante} saine`) : analysisResult.maladie}
                              </h3>
                              {analysisResult.score_confiance < 50 && (
                                <div className="mt-4 p-3 bg-amber-50 border-l-4 border-amber-400 text-amber-800 text-sm flex gap-3">
                                  <AlertTriangle className="shrink-0" size={18} />
                                  <p><strong>{language === 'ar' ? 'تشخيص غير مؤكد' : 'Diagnostic incertain'} ({analysisResult.score_confiance}%)</strong> : {language === 'ar' ? 'جودة الصورة أو نوع النبات قد لا يكون مثالياً.' : "La qualité de l'image ou l'espèce de la plante pourrait ne pas être optimale pour l'IA."}</p>
                                </div>
                              )}
                              <p className="text-emerald-600 dark:text-emerald-400 font-bold mt-2 flex items-center gap-2">
                                <Info size={16} /> {language === 'ar' ? 'النوع المحدد' : 'Espèce identifiée'} : {analysisResult.plante}
                              </p>
                            </div>

                            {/* Circular Confidence Gauge */}
                            <div className="relative w-28 h-28 flex items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-full border-4 border-white dark:border-slate-700 shadow-xl">
                              <svg className="w-24 h-24 transform -rotate-90">
                                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-200 dark:text-slate-700" />
                                <motion.circle
                                  initial={{ strokeDasharray: "0 251" }}
                                  animate={{ strokeDasharray: `${(analysisResult.score_confiance / 100) * 251} 251` }}
                                  transition={{ duration: 1.5, ease: "easeOut" }}
                                  cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent"
                                  className={analysisResult.score_confiance > 80 ? "text-emerald-500" : "text-amber-500"}
                                />
                              </svg>
                              <div className="absolute text-center">
                                <span className="text-xl font-black text-slate-800 dark:text-white">{analysisResult.score_confiance}%</span>
                                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">Indice IA</p>
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
                            <div className="bg-slate-50 p-6 rounded-[28px] border border-slate-100 flex flex-col">
                              <h4 className="flex items-center gap-2 font-black text-slate-800 mb-4 uppercase text-xs tracking-widest">
                                <Info size={16} className="text-emerald-500" />
                                Description Pathologique
                              </h4>
                              <p className="text-sm text-slate-600 leading-relaxed flex-1">
                                {analysisResult.description}
                              </p>
                            </div>

                            <div className="bg-emerald-900 p-6 rounded-[28px] text-white flex flex-col shadow-xl shadow-emerald-900/20">
                              <h4 className="flex items-center gap-2 font-black text-emerald-400 mb-4 uppercase text-xs tracking-widest">
                                <Activity size={16} />
                                Protocole de Traitement
                              </h4>
                              <ul className="space-y-3 flex-1">
                                {analysisResult.solutions && analysisResult.solutions.map((sol, i) => (
                                  <li key={i} className="text-sm font-medium flex items-start gap-3">
                                    <div className="mt-1 bg-emerald-400 p-0.5 rounded-full"><ChevronRight size={12} className="text-emerald-900" /></div>
                                    {sol}
                                  </li>
                                ))}
                              </ul>
                              <div className="mt-6 flex gap-2">
                                <button onClick={handleDownloadPDF} className="flex-1 bg-white/10 hover:bg-white/20 transition py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
                                  <Download size={14} /> Rapport PDF
                                </button>
                                <button onClick={handleShare} className="flex-1 bg-emerald-500 hover:bg-emerald-400 transition py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
                                  <Share2 size={14} /> Partager
                                </button>
                              </div>
                            </div>
                          </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          {/* IoT Control Section */}
          <div id="iot" className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-emerald-100 dark:bg-emerald-900/30 p-2 rounded-xl text-emerald-600 dark:text-emerald-400"><Droplets size={24} /></div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{t.iot_control.title}</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{t.iot_control.mode}</p>
                  <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl w-fit">
                    <button
                      onClick={() => togglePump('mode', 'manuel')}
                      className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${pumpState.mode === 'manuel' ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                      {t.iot_control.manual}
                    </button>
                    <button
                      onClick={() => togglePump('mode', 'auto')}
                      className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${pumpState.mode === 'auto' ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                      {t.iot_control.auto}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{t.iot_control.direct_command}</p>
                  <button
                    disabled={pumpState.mode === 'auto'}
                    onClick={() => togglePump('isActive', !pumpState.isActive)}
                    className={`
                      w-full py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-3 shadow-lg
                      ${pumpState.mode === 'auto' ? 'bg-slate-50 dark:bg-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed shadow-none' : 
                        pumpState.isActive ? 'bg-rose-500 text-white shadow-rose-200 hover:bg-rose-600' : 'bg-emerald-500 text-white shadow-emerald-200 hover:bg-emerald-600'}
                    `}
                  >
                    <Power size={20} />
                    {pumpState.isActive ? t.iot_control.stop_pump : t.iot_control.start_pump}
                  </button>
                  {pumpState.mode === 'auto' && (
                    <p className="mt-3 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase flex items-center gap-2">
                      <Info size={12} /> {t.iot_control.ia_managing}
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-[32px] p-8 border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-all duration-500 ${pumpState.isActive ? 'bg-emerald-500 text-white shadow-2xl shadow-emerald-500/50 animate-pulse' : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500'}`}>
                  <Droplets size={48} />
                </div>
                <h4 className="text-lg font-black text-slate-800 dark:text-white mb-1">
                  {pumpState.isActive ? t.iot_control.pump_active : t.iot_control.pump_stopped}
                </h4>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {pumpState.mode === 'auto' ? t.iot_control.auto_enabled : t.iot_control.manual_enabled}
                </p>
              </div>
            </div>
          </div>

          {/* Machine Learning Assistants Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AssistantCard
              title={t.ml_assistants.crop_title}
              description={t.ml_assistants.crop_desc}
              icon={Activity}
              color="emerald"
              loading={isLoadingCrop}
              result={cropRecommendation}
              onAction={handleRecommendCrop}
              actionLabel={t.ml_assistants.crop_btn}
              t={t}
            />
            <AssistantCard
              title={t.ml_assistants.fert_title}
              description={t.ml_assistants.fert_desc}
              icon={FlaskConical}
              color="indigo"
              loading={isLoadingFertilizer}
              result={fertilizerRecommendation}
              onAction={handleRecommendFertilizer}
              actionLabel={t.ml_assistants.fert_btn}
              isList={true}
              t={t}
            />
          </div>

          {/* Modal de Recadrage */}
          <AnimatePresence>
            {showCropModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
              >
                <motion.div
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.95 }}
                  className="bg-white rounded-[32px] p-8 max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                >
                  <h3 className="text-2xl font-black text-slate-800 mb-2">Recadrer la feuille</h3>
                  <p className="text-slate-500 mb-6 text-sm">Aidez l'IA en centrant la feuille malade et en retirant un maximum d'arrière-plan.</p>
                  
                  <div className="flex-1 overflow-auto bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-4 flex items-center justify-center min-h-[300px]">
                    <ReactCrop
                      crop={crop}
                      onChange={c => setCrop(c)}
                      onComplete={c => setCompletedCrop(c)}
                      aspect={1}
                      className="max-h-[50vh]"
                    >
                      <img
                        ref={imgRef}
                        src={imageToCrop}
                        alt="Crop"
                        onLoad={onImageLoad}
                        className="max-h-[50vh] w-auto object-contain"
                      />
                    </ReactCrop>
                  </div>
                  
                  <div className="flex justify-end gap-4 mt-8">
                    <button
                      onClick={() => setShowCropModal(false)}
                      className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={handleCropComplete}
                      className="px-6 py-3 rounded-xl font-bold text-white bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/30 transition-all flex items-center gap-2"
                    >
                      <CheckCircle2 size={20} />
                      Valider et Analyser
                    </button>
=======
                        </motion.div>
                        )
                      ) : null}
                    </div>
>>>>>>> 7ad671e (Mise à jour AgriNature : Gestion Multi-Zones et Optimisation IoT)
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* IoT Control Section */}
            <div id="iot" className="bg-white rounded-[40px] p-8 shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600"><Droplets size={24} /></div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Contrôle de l'Irrigation</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Mode de Fonctionnement</p>
                    <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit">
                      <button
                        onClick={() => togglePump('mode', 'manuel')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${pumpState.mode === 'manuel' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        MANUEL
                      </button>
                      <button
                        onClick={() => togglePump('mode', 'auto')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${pumpState.mode === 'auto' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        AUTOMATIQUE (IA)
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Commande Directe</p>
                    <button
                      disabled={pumpState.mode === 'auto'}
                      onClick={() => togglePump('isActive', !pumpState.isActive)}
                      className={`
                        w-full py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-3 shadow-lg
                        ${pumpState.mode === 'auto' ? 'bg-slate-50 text-slate-300 cursor-not-allowed shadow-none' : 
                          pumpState.isActive ? 'bg-rose-500 text-white shadow-rose-200 hover:bg-rose-600' : 'bg-emerald-500 text-white shadow-emerald-200 hover:bg-emerald-600'}
                      `}
                    >
                      <Power size={20} />
                      {pumpState.isActive ? "ARRÊTER LA POMPE" : "DÉMARRER LA POMPE"}
                    </button>
                    {pumpState.mode === 'auto' && (
                      <p className="mt-3 text-[10px] font-bold text-emerald-600 uppercase flex items-center gap-2">
                        <Info size={12} /> L'IA gère actuellement l'arrosage selon l'humidité du sol.
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-[32px] p-8 border border-slate-100 flex flex-col items-center justify-center text-center">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-all duration-500 ${pumpState.isActive ? 'bg-emerald-500 text-white shadow-2xl shadow-emerald-500/50 animate-pulse' : 'bg-slate-200 text-slate-400'}`}>
                    <Droplets size={48} />
                  </div>
                  <h4 className="text-lg font-black text-slate-800 mb-1">
                    {pumpState.isActive ? "Pompe en cours d'utilisation" : "Pompe à l'arrêt"}
                  </h4>
                  <p className="text-sm text-slate-500 font-medium">
                    {pumpState.mode === 'auto' ? "Gestion intelligente activée" : "Mode manuel activé"}
                  </p>
                </div>
              </div>
            </div>

            {/* Machine Learning Assistants Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <AssistantCard
                title="Recommandation de Culture"
                description="Basé sur l'analyse multivariée (Random Forest) des nutriments et du climat."
                icon={Activity}
                color="emerald"
                loading={isLoadingCrop}
                result={cropRecommendation}
                onAction={handleRecommendCrop}
                actionLabel="Lancer la Prédiction"
              />
              <AssistantCard
                title="Optimisation NPK"
                description="Ajustement précis de la fertilisation pour maximiser le rendement."
                icon={FlaskConical}
                color="indigo"
                loading={isLoadingFertilizer}
                result={fertilizerRecommendation}
                onAction={handleRecommendFertilizer}
                actionLabel="Calculer les Besoins"
                isList={true}
              />
            </div>

            {/* Modal de Recadrage */}
            <AnimatePresence>
              {showCropModal && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
                >
                  <motion.div
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.95 }}
                    className="bg-white rounded-[32px] p-8 max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                  >
                    <h3 className="text-2xl font-black text-slate-800 mb-2">Recadrer la feuille</h3>
                    <p className="text-slate-500 mb-6 text-sm">Aidez l'IA en centrant la feuille malade et en retirant un maximum d'arrière-plan.</p>
                    
                    <div className="flex-1 overflow-auto bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-4 flex items-center justify-center min-h-[300px]">
                      <ReactCrop
                        crop={crop}
                        onChange={c => setCrop(c)}
                        onComplete={c => setCompletedCrop(c)}
                        aspect={1}
                        className="max-h-[50vh]"
                      >
                        <img
                          ref={imgRef}
                          src={imageToCrop}
                          alt="Crop"
                          onLoad={onImageLoad}
                          className="max-h-[50vh] w-auto object-contain"
                        />
                      </ReactCrop>
                    </div>
                    
                    <div className="flex justify-end gap-4 mt-8">
                      <button
                        onClick={() => setShowCropModal(false)}
                        className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                      >
                        Annuler
                      </button>
                      <button
                        onClick={handleCropComplete}
                        className="px-6 py-3 rounded-xl font-bold text-white bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/30 transition-all flex items-center gap-2"
                      >
                        <CheckCircle2 size={20} />
                        Valider et Analyser
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        ) : activeView === 'history' ? (
          <AnalysisHistory 
            history={analysisHistory} 
            onViewDetail={(item) => {
              setAnalysisResult(item.result);
              setSelectedImage(item.image);
              setActiveView('dashboard');
              setTimeout(() => {
                const el = document.getElementById('analyses');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            onDelete={(id) => setAnalysisHistory(prev => prev.filter(item => item.id !== id))}
          />
        ) : activeView === 'zones' ? (
          <ZoneManager 
            zones={zones} 
            activeZoneId={activeZoneId}
            onSwitchZone={(id) => {
              setActiveZoneId(id);
              setActiveView('dashboard');
            }}
            onAddZone={(newZone) => setZones([...zones, { 
              ...newZone, 
              id: 'zone-' + Date.now(), 
              sensorsData: { 
                humidite: 50, 
                temperature: 25, 
                ph: 6.5, 
                N: 40 + Math.floor(Math.random() * 40), 
                P: 30 + Math.floor(Math.random() * 30), 
                K: 20 + Math.floor(Math.random() * 20), 
                rainfall: 0 
              } 
            }])}
            onDeleteZone={(id) => {
              const filtered = zones.filter(z => z.id !== id);
              if (filtered.length > 0) {
                setZones(filtered);
                if (activeZoneId === id) setActiveZoneId(filtered[0].id);
              }
            }}
          />
        ) : (
          <ChatInterface 
            sessions={sessions}
            currentSessionId={currentSessionId}
            setCurrentSessionId={setCurrentSessionId}
            onNewChat={handleNewChat}
            onDeleteChat={handleDeleteChat}
            messages={chatMessages}
            input={inputMessage}
            setInput={setInputMessage}
            onSend={handleSendMessage}
            isTyping={isTyping}
            chatEndRef={chatEndRef}
          />
        )}
      </main>

      {/* Floating Chatbot */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
<<<<<<< HEAD
          {isChatOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="absolute bottom-20 right-0 w-80 md:w-96 bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col h-[500px]"
            >
              {/* Chat Header */}
              <div className="bg-emerald-600 p-6 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Activity size={20} />
                  </div>
                  <div>
                    <h4 className="font-black text-sm uppercase tracking-wider">AgriBot Expert</h4>
                    <p className="text-[10px] text-emerald-100 font-bold">{t.chatbot.online}</p>
                  </div>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="hover:bg-white/20 p-2 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50 dark:bg-slate-950">
                {chatMessages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`
                      max-w-[85%] p-4 rounded-2xl text-sm font-medium shadow-sm
                      ${msg.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-700'}
                    `}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-700 flex gap-1">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder={t.chatbot.placeholder}
                  className="flex-1 bg-slate-100 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-emerald-500 transition-all outline-none text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim()}
                  className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 transition-all shadow-lg shadow-emerald-600/20"
                >
                  <Send size={20} />
                </button>
              </form>
            </motion.div>
          )}
=======
          {/* Interface flottante supprimée au profit de la vue dédiée */}
>>>>>>> 7ad671e (Mise à jour AgriNature : Gestion Multi-Zones et Optimisation IoT)
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setActiveView('chat')}
          className={`
            w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300
            ${activeView === 'chat' ? 'scale-0 opacity-0' : 'bg-emerald-600 text-white'}
          `}
        >
          <MessageCircle size={28} />
        </motion.button>
      </div>
    </div>
  );
}

// Sub-components for cleaner code
function SensorCard({ icon: Icon, label, value, unit, color, alert, t }) {
  const colors = {
    blue: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-800',
    orange: 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 border-orange-100 dark:border-orange-800',
    purple: 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-800',
    emerald: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800'
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className={`bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border transition-all duration-300 ${alert ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-800'}`}
    >
      <div className="flex items-center gap-4">
        <div className={`p-4 rounded-2xl ${colors[color]} ${alert ? 'bg-rose-500 text-white animate-bounce' : ''}`}>
          <Icon size={32} />
        </div>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-slate-900 dark:text-white">{value}</span>
            <span className="text-sm font-bold text-slate-400">{unit}</span>
          </div>
        </div>
      </div>
      {alert && (
        <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-tighter">
          <AlertTriangle size={14} /> {t.sensors.alert}
        </div>
      )}
    </motion.div>
  );
}

function AssistantCard({ title, description, icon: Icon, color, loading, result, onAction, actionLabel, isList, t }) {
  const colorSchemes = {
    emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-900 dark:text-emerald-100', border: 'border-emerald-100 dark:border-emerald-800', btn: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' },
    indigo: { bg: 'bg-indigo-50 dark:bg-indigo-900/20', text: 'text-indigo-900 dark:text-indigo-100', border: 'border-indigo-100 dark:border-indigo-800', btn: 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200' }
  };
  const theme = colorSchemes[color];

  return (
    <div className={`rounded-[32px] p-8 border ${theme.border} ${theme.bg} flex flex-col justify-between shadow-sm`}>
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className={`${theme.btn.split(' ')[0]} p-2 rounded-xl text-white`}><Icon size={20} /></div>
          <h4 className={`font-black text-lg ${theme.text}`}>{title}</h4>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-8 leading-relaxed font-medium">{description}</p>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-slate-800 p-6 rounded-2xl mb-8 border border-white dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-none"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 text-center">{t.ml_assistants.result_ia}</p>
              {isList ? (
                <div className="space-y-2">
                  {result.map((r, i) => (
                    <div key={i} className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${theme.btn.split(' ')[0]}`}></div>
                      {r}
                    </div>
                  ))}
                </div>
              ) : (
                <div className={`text-2xl font-black text-center uppercase tracking-widest ${theme.text}`}>{result}</div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        onClick={onAction}
        disabled={loading}
        className={`w-full ${theme.btn} text-white py-4 rounded-2xl font-black text-sm transition-all duration-300 shadow-lg active:scale-95 flex justify-center items-center gap-3`}
      >
        {loading ? <Loader2 className="animate-spin" size={20} /> : <Activity size={20} />}
        {actionLabel}
      </button>
    </div>
  );
}

function ChatInterface({ sessions, currentSessionId, setCurrentSessionId, onNewChat, onDeleteChat, messages, input, setInput, onSend, isTyping, chatEndRef }) {
  return (
    <div className="flex-1 flex h-full bg-white overflow-hidden">
      {/* Sessions Sidebar */}
      <div className="w-72 bg-slate-50 border-r border-slate-200 flex flex-col hidden lg:flex">
        <div className="p-4">
          <button
            onClick={onNewChat}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20"
          >
            <Plus size={18} />
            Nouvelle Discussion
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto px-4 space-y-2 pb-4">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Historique des sessions</p>
          {sessions.map((session) => (
            <div
              key={session.id}
              onClick={() => setCurrentSessionId(session.id)}
              className={`
                group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border
                ${currentSessionId === session.id 
                  ? 'bg-white border-emerald-200 text-emerald-700 shadow-sm' 
                  : 'border-transparent text-slate-600 hover:bg-white hover:border-slate-200'}
              `}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <MessageCircle size={16} className={currentSessionId === session.id ? 'text-emerald-500' : 'text-slate-400'} />
                <span className="text-sm font-bold truncate">{session.title}</span>
              </div>
              <button
                onClick={(e) => onDeleteChat(session.id, e)}
                className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-rose-50 hover:text-rose-500 rounded-lg transition-all text-slate-400"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-slate-50/30">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`
                  max-w-[90%] md:max-w-[80%] p-5 md:p-6 rounded-[24px] md:rounded-[32px] text-sm font-medium shadow-sm leading-relaxed
                  ${msg.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none shadow-emerald-200' : 'bg-white text-slate-700 rounded-tl-none border border-slate-100 shadow-slate-100'}
                `}>
                  <div className="flex items-center gap-2 mb-3 border-b pb-2 border-current opacity-30">
                    {msg.role === 'user' ? <Info size={12} /> : <Cpu size={12} />}
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      {msg.role === 'user' ? 'Vous' : 'AgriBot Expert'}
                    </span>
                  </div>
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                      ul: ({node, ...props}) => <ul className="list-disc ml-4 mb-2" {...props} />,
                      ol: ({node, ...props}) => <ol className="list-decimal ml-4 mb-2" {...props} />,
                      li: ({node, ...props}) => <li className="mb-1" {...props} />,
                      a: ({node, ...props}) => <a className={`${msg.role === 'user' ? 'text-emerald-200' : 'text-emerald-600'} underline hover:opacity-80 transition-opacity`} target="_blank" rel="noopener noreferrer" {...props} />,
                      code: ({node, inline, ...props}) => inline 
                        ? <code className={`${msg.role === 'user' ? 'bg-emerald-700' : 'bg-slate-100'} px-1 rounded font-mono text-xs`} {...props} />
                        : <code className="block bg-slate-800 p-4 rounded-2xl text-emerald-400 font-mono text-xs overflow-x-auto my-4 shadow-inner" {...props} />,
                      strong: ({node, ...props}) => <strong className="font-black" {...props} />,
                      table: ({node, ...props}) => (
                        <div className="overflow-x-auto my-4 rounded-2xl border border-slate-200 bg-white">
                          <table className="min-w-full divide-y divide-slate-200" {...props} />
                        </div>
                      ),
                      th: ({node, ...props}) => <th className="px-4 py-3 bg-slate-50 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest" {...props} />,
                      td: ({node, ...props}) => <td className="px-4 py-3 text-xs border-t border-slate-100 text-slate-600" {...props} />,
                    }}
                  >
                    {msg.text}
                  </ReactMarkdown>
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white p-6 rounded-3xl rounded-tl-none border border-slate-100 shadow-sm flex gap-1.5">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 bg-white border-t border-slate-100">
          <form onSubmit={onSend} className="max-w-4xl mx-auto flex gap-3 md:gap-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question à l'IA AgriBot..."
              className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 md:px-6 py-3 md:py-4 text-sm font-medium focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="bg-emerald-600 text-white px-4 md:px-8 rounded-2xl hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2 font-bold"
            >
              <span className="hidden md:inline">Envoyer</span>
              <Send size={20} />
            </button>
          </form>
          <p className="text-center text-[8px] md:text-[10px] text-slate-400 mt-4 uppercase font-bold tracking-widest">
            AgriBot peut faire des erreurs. Vérifiez les informations importantes.
          </p>
        </div>
      </div>
    </div>
  );
}

function AnalysisHistory({ history, onViewDetail, onDelete }) {
  return (
    <div className="p-8 space-y-8">
      {history.length === 0 ? (
        <div className="bg-white rounded-[40px] p-20 text-center border-2 border-dashed border-slate-200">
          <Camera size={64} className="mx-auto text-slate-300 mb-6" />
          <h3 className="text-2xl font-black text-slate-900 mb-2">Aucun scan enregistré</h3>
          <p className="text-slate-500">Commencez par scanner une plante pour voir l'historique apparaître ici.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {history.map((item) => (
            <motion.div
              key={item.id}
              whileHover={{ y: -10 }}
              className="bg-white rounded-[32px] overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 group"
            >
              <div className="h-48 relative overflow-hidden">
                <img src={item.image} alt="Scan" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-2 ${item.result.is_healthy ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                  {item.result.is_healthy ? 'Saine' : 'Malade'}
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                  <Activity size={12} /> {item.date}
                </div>
                <h4 className="text-lg font-black text-slate-900 mb-4 truncate">
                  {item.result.is_healthy ? `Feuille de ${item.result.plante}` : item.result.maladie}
                </h4>
                <div className="flex gap-2">
                  <button
                    onClick={() => onViewDetail(item)}
                    className="flex-1 bg-slate-900 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
                  >
                    Voir Rapport
                  </button>
                  <button
                    onClick={() => onDelete(item.id)}
                    className="p-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-100 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function ZoneManager({ zones, activeZoneId, onSwitchZone, onAddZone, onDeleteZone }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newZone, setNewZone] = useState({ name: '', area: '', soilType: '', activeCrop: '' });

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-2xl font-black text-slate-900">Vos Exploitations</h3>
          <p className="text-slate-500">Gérez et surveillez vos différentes zones agricoles</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-emerald-600 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all"
        >
          <Plus size={20} /> AJOUTER UNE ZONE
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {zones.map((zone) => (
          <motion.div
            key={zone.id}
            whileHover={{ y: -5 }}
            className={`bg-white rounded-[40px] p-8 border-2 transition-all duration-300 ${activeZoneId === zone.id ? 'border-emerald-500 shadow-xl shadow-emerald-500/10' : 'border-slate-100 shadow-sm'}`}
          >
            <div className="flex justify-between items-start mb-6">
              <div className={`p-4 rounded-2xl ${activeZoneId === zone.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                <MapPin size={32} />
              </div>
              {zones.length > 1 && (
                <button onClick={() => onDeleteZone(zone.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
                  <X size={20} />
                </button>
              )}
            </div>

            <h4 className="text-xl font-black text-slate-900 mb-2">{zone.name}</h4>
            <div className="space-y-3 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Surface</span>
                <span className="text-slate-700 font-black">{zone.area}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Type de Sol</span>
                <span className="text-slate-700 font-black">{zone.soilType}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Culture Active</span>
                <span className="text-emerald-600 font-black">{zone.activeCrop}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => onSwitchZone(zone.id)}
                className={`flex-1 py-3 rounded-2xl text-xs font-black transition-all ${activeZoneId === zone.id ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
              >
                {activeZoneId === zone.id ? 'ZONE ACTIVE' : 'PILOTER CETTE ZONE'}
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal Ajout Zone */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[40px] p-10 max-w-lg w-full shadow-2xl"
            >
              <h3 className="text-2xl font-black text-slate-900 mb-6 tracking-tight">Nouvelle Exploitation</h3>
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Nom de la ferme / zone</label>
                  <input
                    type="text"
                    placeholder="Ex: Ferme de l'Atlas"
                    className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={newZone.name}
                    onChange={(e) => setNewZone({ ...newZone, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Surface</label>
                    <input
                      type="text"
                      placeholder="Ex: 5 ha"
                      className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={newZone.area}
                      onChange={(e) => setNewZone({ ...newZone, area: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Culture</label>
                    <input
                      type="text"
                      placeholder="Ex: Tomates"
                      className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={newZone.activeCrop}
                      onChange={(e) => setNewZone({ ...newZone, activeCrop: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Type de sol</label>
                  <select
                    className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={newZone.soilType}
                    onChange={(e) => setNewZone({ ...newZone, soilType: e.target.value })}
                  >
                    <option value="">Sélectionner un type</option>
                    <option value="Argileux">Argileux</option>
                    <option value="Sableux">Sableux</option>
                    <option value="Limoneux">Limoneux</option>
                    <option value="Argilo-limoneux">Argilo-limoneux</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4 mt-10">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-4 rounded-2xl font-black text-slate-500 hover:bg-slate-100 transition-all"
                >
                  ANNULER
                </button>
                <button
                  onClick={() => {
                    onAddZone(newZone);
                    setShowAddModal(false);
                    setNewZone({ name: '', area: '', soilType: '', activeCrop: '' });
                  }}
                  disabled={!newZone.name || !newZone.area}
                  className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 transition-all"
                >
                  CRÉER LA ZONE
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
