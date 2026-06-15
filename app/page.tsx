'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, Flame, Compass, MapPin, Users, Calendar, 
  Volume2, Music, Play, Pause, ChevronRight, PlusCircle, 
  Check, BookOpen, Send, Skull, LogOut, Radio, 
  Sparkles, Award, RotateCcw, AlertTriangle, MessageSquare,
  ThumbsUp, Trash2, Heart, VolumeX, Eye, ShoppingCart, 
  ShoppingBag, Video, Headphones, MessageCircle, Plus, Minus, Search, Home as HomeIcon,
  Menu, X, Lock, Unlock, User, EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// ==========================================
// V-TWIN MOTORCYCLE SOUND SYNTHESIZER
// ==========================================
class MotorcycleEngine {
  private ctx: AudioContext | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private isRunning: boolean = false;

  start() {
    if (this.isRunning) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
      
      // V-Twin has low-speed mechanical thumping grunts (about 30-70Hz)
      this.osc1 = this.ctx.createOscillator();
      this.osc1.type = 'sawtooth';
      this.osc1.frequency.setValueAtTime(32, this.ctx.currentTime); // low exhaust rattle

      this.osc2 = this.ctx.createOscillator();
      this.osc2.type = 'triangle';
      this.osc2.frequency.setValueAtTime(16, this.ctx.currentTime); // sub-bass feel

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(85, this.ctx.currentTime); 
      this.filter.Q.setValueAtTime(5, this.ctx.currentTime);

      this.gain = this.ctx.createGain();
      this.gain.gain.setValueAtTime(0.001, this.ctx.currentTime);

      this.osc1.connect(this.filter);
      this.osc2.connect(this.filter);
      this.filter.connect(this.gain);
      this.gain.connect(this.ctx.destination);

      this.osc1.start();
      this.osc2.start();
      this.isRunning = true;

      // Rev the engine immediately on starting!
      const now = this.ctx.currentTime;
      this.gain.gain.linearRampToValueAtTime(0.2, now + 0.1);
      this.osc1.frequency.exponentialRampToValueAtTime(80, now + 0.25);
      this.filter.frequency.exponentialRampToValueAtTime(380, now + 0.25);
      
      this.osc1.frequency.exponentialRampToValueAtTime(34, now + 0.85); // Back to idle rumble
      this.filter.frequency.exponentialRampToValueAtTime(95, now + 0.85);
      this.gain.gain.linearRampToValueAtTime(0.1, now + 0.85);

    } catch (e) {
      console.warn("Navegador bloqueou áudio sem interação inicial", e);
    }
  }

  setThrottle(revValue: number) { // index 0 to 1
    if (!this.isRunning || !this.ctx || !this.osc1 || !this.filter || !this.gain) return;
    const now = this.ctx.currentTime;
    const freq = 34 + (revValue * 72); // max 106 Hz
    const filterFreq = 95 + (revValue * 280); // max 375 Hz
    const volume = 0.1 + (revValue * 0.15); // max 0.25

    this.osc1.frequency.setTargetAtTime(freq, now, 0.08);
    this.filter.frequency.setTargetAtTime(filterFreq, now, 0.12);
    this.gain.gain.setTargetAtTime(volume, now, 0.08);
  }

  stop() {
    if (!this.isRunning) return;
    try {
      if (this.ctx) {
        const now = this.ctx.currentTime;
        this.gain?.gain.linearRampToValueAtTime(0.001, now + 0.15);
        setTimeout(() => {
          this.osc1?.stop();
          this.osc2?.stop();
          this.ctx?.close();
          this.isRunning = false;
        }, 200);
      }
    } catch (_) {
      this.isRunning = false;
    }
  }
}

// ==========================================
// MOCK STATIC DATA FOR CUSTOMIZED SECTIONS
// ==========================================
const COMBOIOS_RIDES = [
  {
    id: 'c-1',
    title: 'COMBOIO #142 - Serra da Serpente (Bauru - SP)',
    date: '20 de Junho de 2026',
    time: '06:30',
    meetingPoint: 'Sede Trielos Bauru - Rod. Marechal Rondon Km 332',
    distance: '180 km',
    captain: 'Piston (Road Captain)',
    difficulty: 'Média',
    description: 'Pilotagem clássica em formação de xadrez (escalonada). Parada técnica para abastecimento e café tropeiro de beira de estrada. Retorno previsto para as 15:00.',
    helpers: ['Asfalto', 'Coyote'],
    initialAttendees: ['Condor', 'Caniço', 'Asfalto', 'Piston', 'Coyote', 'Garfo de Ferro']
  },
  {
    id: 'c-2',
    title: 'COMBOIO #143 - Serra de Paranapiacaba & Neblina Úmida',
    date: '05 de Julho de 2026',
    time: '05:45',
    meetingPoint: 'Posto Graal Marechal, Bauru',
    distance: '310 km',
    captain: 'Asfalto (Sarg. Armas)',
    difficulty: 'Alta',
    description: 'Nível elevado de pilotagem devido a descidas úmidas e forte neblina matinal. Exigência total de faróis de neblina e freios perfeitamente revisados.',
    helpers: ['Piston', 'Apache'],
    initialAttendees: ['Caniço', 'Asfalto', 'Lobo Estradeiro', 'Trovão V-Twin']
  },
  {
    id: 'c-3',
    title: 'COMBOIO #144 - Saída Social: Abrigo e Caridade em Bauru',
    date: '19 de Julho de 2026',
    time: '08:30',
    meetingPoint: 'Sede Trielos Bauru',
    distance: '60 km',
    captain: 'Caniço (Vice-Presidente)',
    difficulty: 'Fácil',
    description: 'Comboio livre em velocidade moderada até os pontos de distribuição de doações arrecadadas na Campanha do Agasalho. Permitida a participação de familiares e amigos na garupa.',
    helpers: ['Coyote', 'Apache'],
    initialAttendees: ['Condor', 'Caniço', 'Piston', 'Apache', 'Coyote', 'Guardião V-Twin']
  }
];

const EVENTS_SOCIAL = [
  {
    id: 'e-1',
    title: 'Costelão de Chão Tradicional - Aniversário Sede Bauru',
    date: '27 de Junho de 2026',
    time: '13:00',
    location: 'Sede Campestre Trielos MC, Bauru',
    description: 'Nosso tradicional almoço de aniversário! Costela premium assada no fogo de chão, chopp artesanal gelado e show ao vivo de classic rock com a banda Old-Bikers e Iron-Road.',
    attendingCount: 38
  },
  {
    id: 'e-2',
    title: 'Noite de Hambúrguer na Grelha & Rock Acústico',
    date: '11 de Julho de 2026',
    time: '19:30',
    location: 'Pub Central Trielos, Bauru',
    description: 'Sexta-feira de confraternização dos coletes da sede. Hambúrgueres artesanais na brasa preparados pelos irmãos Coyote e Caniço. Som de rock acústico dos anos 70 e 80.',
    attendingCount: 22
  },
  {
    id: 'e-3',
    title: 'Feijoada Beneficente da Ala de Damas',
    date: '02 de Agosto de 2026',
    time: '12:00',
    location: 'Galpão Principal Sede',
    description: 'Ação solidária em prol do asilo de Bauru. Consumo no local ou retirada em embalagens de viagem. Participação especial de uma dupla de Blues acústico.',
    attendingCount: 45
  }
];

const STORE_PRODUCTS = [
  {
    id: 'p-1',
    name: 'Colete de Couro Bovino Legítimo Trielos',
    category: 'Vestuário',
    price: 480.00,
    desc: 'Couro bovino natural pesado com costura reforçada de alta densidade. Pronto para receber os patches.',
    img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'p-2',
    name: 'Blusão Hoodie Estrada Trielos "Irmandade"',
    category: 'Vestuário',
    price: 195.00,
    desc: 'Algodão premium peluciado super aquecido, ideal para as longas viagens em baixas temperaturas.',
    img: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'p-3',
    name: 'Camiseta Oficial Estonada Trielos MC',
    category: 'Vestuário',
    price: 85.00,
    desc: 'Malha premium 100% algodão pré-lavado. Visual estonado cinza escuro com estampa de águia e pistões.',
    img: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'p-4',
    name: 'Boné Trucker Vintage Trielos Bauru',
    category: 'Acessórios',
    price: 75.00,
    desc: 'Design clássico ajustável com tela respirável de alta resistência e brasão de bronze bordado.',
    img: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'p-5',
    name: 'Patch Bordado Termocolante Três Elos',
    category: 'Patches',
    price: 35.00,
    desc: 'Patch Oficial com 8cm de diâmetro. Bordado de alta fusão resistente a sol, vento e poeira.',
    img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'p-6',
    name: 'Chaveiro Metálico Pistão Cromado',
    category: 'Acessórios',
    price: 28.00,
    desc: 'Pistão em miniatura fundido em zamac com gravação a laser sobre acabamento escovado.',
    img: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&auto=format&fit=crop&q=60'
  }
];

const YOUTUBE_VIDEOS = [
  {
    id: 'vid-1',
    title: 'Ronco Brutal & Viagem de Aniversário - Trielos MC Bauru v12',
    category: 'Viagens',
    youtubeCode: 'dQw4w9WgXcQ',
    desc: 'Acompanhe o comboio com dezenas de cruiser roncando forte rumo à Rodovia Rondon. Gravações exclusivas em 4K.',
    duration: '12:45',
    views: '3.420 visualizações',
    date: 'Publicado há 1 semana',
    thumbnail: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=500&auto=format&fit=crop&q=60',
    commentsList: [
      { author: 'Lobo Solitário', text: 'Ronco sensacional dos bicilíndricos! O asfalto tremeu.', date: 'Há 3 dias' },
      { author: 'Marcos Almeida', text: 'Perfeito esse comboio escalonado. Estarei no próximo passeio!', date: 'Há 5 dias' }
    ]
  },
  {
    id: 'vid-2',
    title: 'Curva da Serpente - Aula de Pilotagem Curva Fechada com Piston',
    category: 'Tutoriais',
    youtubeCode: '2XAtvPr6gS8',
    desc: 'Tutorial a bordo de uma custom demonstrando o deslocamento do quadril, técnicas de contraesterço e frenagem prudente.',
    duration: '18:10',
    views: '1.850 visualizações',
    date: 'Publicado há 3 semanas',
    thumbnail: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=500&auto=format&fit=crop&q=60',
    commentsList: [
      { author: 'Asfalto', text: 'Essas curvas exigem atenção redobrada. Parabéns capitão!', date: 'Há 2 semanas' },
      { author: 'Carla Custom', text: 'Dicas incríveis de contraesterço! Aprendi muito.', date: 'Há 2 semanas' }
    ]
  },
  {
    id: 'vid-3',
    title: 'Sexta-feira de Pub & Hamburgada Clássica na Sede',
    category: 'Eventos',
    youtubeCode: 'dQw4w9WgXcQ',
    desc: 'Vlog dos bastidores da nossa sede em Bauru: organizando coletas, cortando cabelo e grelhando hambúrguer com rock de qualidade.',
    duration: '09:15',
    views: '920 visualizações',
    date: 'Publicado há 1 mês',
    thumbnail: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=500&auto=format&fit=crop&q=60',
    commentsList: [
      { author: 'Coyote', text: 'Churrasqueira cantando e cerveja estalando! Apareçam.', date: 'Há 1 mês' }
    ]
  },
  {
    id: 'vid-4',
    title: 'De Bauru ao Fim do Mundo - Expedição Ushuaia Trielos MC',
    category: 'Documentários',
    youtubeCode: 'dQw4w9WgXcQ',
    desc: 'O épico documentário da nossa expedição mais longa: 8.500 km superando ventos desérticos patagônicos e altitude nos Andes.',
    duration: '45:30',
    views: '5.800 visualizações',
    date: 'Publicado há 2 meses',
    thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=60',
    commentsList: [
      { author: 'Condor', text: 'Orgulho gigante desse bando. Viagem que gravou o nome da nossa sede na América do Sul.', date: 'Há 2 meses' }
    ]
  }
];

const PODCAST_EPISODES = [
  {
    id: 'pod-1',
    title: 'Estrada Cast #12 - A Alma do Ronco V-Twin & Customização Rústica',
    duration: '45:20',
    hosts: 'Condor & Coyote',
    guest: 'Zé do Alinhamento (Mecânico Clássico)',
    topic: 'Conversamos sobre o mistério do ronco compassado dos motores bicilíndricos arrefecidos a ar, a história do guidão seca-suvaco e escapamento reto direto.'
  },
  {
    id: 'pod-2',
    title: 'Estrada Cast #11 - Como Dominar e Liderar um Comboio como Road Captain',
    duration: '38:15',
    hosts: 'Piston (Road Captain)',
    guest: 'Inspetor Carlos (Polícia Rodoviária)',
    topic: 'Entenda os sinais vitais, códigos de cores, batedores nas esquinas e os protocolos automáticos em caso de panfletagem ou queda mecânica.'
  },
  {
    id: 'pod-3',
    title: 'Estrada Cast #10 - O Nascimento do Trielos em Bauru (2012)',
    duration: '52:40',
    hosts: 'Condor & Caniço',
    guest: 'Diretoria Executiva',
    topic: 'Relembramos as primeiras motos, a costura à mão do primeiro brasão, as noites chuvosas sem celular na estrada e os três elos indestrutíveis.'
  }
];

// ==========================================
// MOCK STATIC DATA
// ==========================================
const CLAN_MEMBERS = [
  { id: 1, name: "Condor", role: "Presidente fundador", bike: "Harley-Davidson Heritage Softail 1600", status: "Estrada", pic: "https://picsum.photos/seed/condor/200/200" },
  { id: 2, name: "Caniço", role: "Vice-Presidente", bike: "Harley-Davidson Road King Classic", status: "Estrada", pic: "https://picsum.photos/seed/canico/200/200" },
  { id: 3, name: "Asfalto", role: "Sargento de Armas", bike: "Harley-Davidson Fat Boy Custom", status: "Quartel", pic: "https://picsum.photos/seed/asfalto/200/200" },
  { id: 4, name: "Piston", role: "Road Captain", bike: "Suzuki Boulevard M1500", status: "Estrada", pic: "https://picsum.photos/seed/piston/200/200" },
  { id: 5, name: "Coyote", role: "Tesoureiro", bike: "Triumph Tiger 900 Rally", status: "Quartel", pic: "https://picsum.photos/seed/coyote/200/200" },
  { id: 6, name: "Apache", role: "Meio-Escudo", bike: "Kawasaki Vulcan 900 Custom", status: "Sede", pic: "https://picsum.photos/seed/apache/200/200" },
];

const INITIAL_MESSAGES = [
  { id: '1', author: "Condor", role: "Presidente", text: "Bem-vindos ao novo portal do Trielos MC! Força nas pernas, respeito na pele e lealdade no asfalto. Irmãos unidos sempre!", stamp: "Estrada Livre", fists: 12, date: "Hoje, 09:30" },
  { id: '2', author: "Piston", role: "Road Captain", text: "Roteiro da Serra do Rio do Rastro fechado. Revisem pneus, óleo e relação. Sairemos com o tanque cheio no sábado às 06h!", stamp: "Asfalto Quente", fists: 8, date: "Hoje, 08:15" },
  { id: '3', author: "Caniço", role: "Vice-Presidente", text: "Encontrei um ponto ótimo de parada no km 142 da BR. Um café tropeiro sensacional. Marcado no mapa da viagem.", stamp: "Pausa do Café", fists: 5, date: "Ontem, 20:45" },
];

const RIDES = [
  {
    id: 'ride-1',
    destination: "Curva da Serpente & Rota Colonial",
    date: "19 de Junho de 2026",
    meetingPoint: "Posto do Chaminé, BR-116",
    time: "06:30",
    distance: "240 km",
    captain: "Piston (Road Captain)",
    difficulty: "Alta",
    description: "Serra sinuosa com 42 curvas desafiadoras e asfalto aderente. Parada técnica na Vila Germânica para almoço campeiro.",
    helpers: ["Apache", "Condor", "Caniço"],
    confirmedCount: 9,
  },
  {
    id: 'ride-2',
    destination: "Encontro dos Motoclubes - Sede Velha",
    date: "27 de Junho de 2026",
    meetingPoint: "Sede Campestre Trielos MC",
    time: "14:00",
    distance: "80 km",
    captain: "Asfalto (Sarg. Armas)",
    difficulty: "Fácil",
    description: "Comboio de confraternização anual de inverno e churrasco de chão. Aberto a amigos e prósperos do clube.",
    helpers: ["Coyote", "Caniço"],
    confirmedCount: 18,
  }
];

const MUSIC_STATIONS = [
  { id: 'st-1', name: "Rádio Rock Estrada", desc: "Clássicos do rock internacional e nacional", freq: "98.5 FM", tracks: ["Born to be Wild - Steppenwolf", "Highway to Hell - AC/DC", "Bad to the Bone - George Thorogood", "Midnight Rider - Allman Brothers"] },
  { id: 'st-2', name: "Metal Route 66", desc: "Heavy metal acelerado para trechos de reta", freq: "106.6 FM", tracks: ["Ace of Spades - Motörhead", "Iron Man - Black Sabbath", "The Trooper - Iron Maiden", "Turbo Lover - Judas Priest"] },
  { id: 'st-3', name: "Custom Blues Band", desc: "Blues clássico e ritmos calmos de estrada", freq: "91.2 FM", tracks: ["La Grange - ZZ Top", "Pride and Joy - Stevie Ray Vaughan", "Roadhouse Blues - The Doors", "Sharp Dressed Man - ZZ Top"] },
];

const STATUTES = [
  "Respeito incondicional à hierarquia e subordinação direta ao Colete Trielos MC.",
  "Nunca deixar um irmão para trás em panes, acidentes ou dificuldades de estrada.",
  "Zelar incondicionalmente pelo bom nome do Trielos MC perante a sociedade e outros clubes.",
  "Manter a moto com manutenção em dia, pneus seguros e freios regulados.",
  "Sempre pilotar sóbrio e concentrado, respeitando as ordens e o ritmo do Road Captain.",
  "Lealdade e sigilo absoluto sobre os assuntos internos debatidos na sede (Quartel).",
  "O escudo e cores do clube pertencem ao Trielos MC e devem ser portados com honra máxima.",
  "Contribuir pontualmente com a Caixinha do Clube para manutenções sociais e emergências.",
];

const QUIZ_QUESTIONS = [
  {
    question: "O que simboliza os 'Tri-elos' (Três Elos) no brasão do nosso moto clube?",
    options: [
      "Motor, Pneu e Guidão",
      "Respeito, Lealdade e Irmandade",
      "Gasolina, Álcool e Óleo",
      "Passado, Presente e Futuro na estrada"
    ],
    answer: 1
  },
  {
    question: "Quando um irmão da frente levanta o braço esquerdo com o punho fechado, o que os seguidores devem fazer?",
    options: [
      "Parar imediatamente o comboio",
      "Ultrapassar pelo lado direito",
      "Aumentar a velocidade",
      "Se preparar para reduzir e parar em fila única"
    ],
    answer: 3
  },
  {
    question: "Qual postura é indispensável ao pilotar em comboio oficial do Trielos MC?",
    options: [
      "Pilotar em zigue-zague desordenado para preencher a pista",
      "Manter a formação padrão em xadrez (escalonada) e sinalizar obstáculos no chão",
      "Tentar ultrapassar o Road Captain sempre que possível",
      "Pilotar grudado no pneu do irmão à frente para economizar vácuo"
    ],
    answer: 1
  }
];

export default function Home() {
  const [hasStarted, setHasStarted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('trielos_logged_in') === 'true';
    }
    return false;
  });
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<'lousa' | 'comboios' | 'agendaSocial' | 'triStore' | 'youtube' | 'ouvidoria' | 'podcast' | 'diretoria'>('lousa');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Announcements state
  const [announcements, setAnnouncements] = useState<{ id: string; title: string; content: string; date: string; category: string }[]>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('trielos_announcements');
      if (cached) return JSON.parse(cached);
    }
    return [
      { id: 'ann-1', title: '⚠️ REUNIÃO GERAL DA DIRETORIA', content: 'Convocação oficial para todos os membros prósperos e oficiais para o alinhamento do Calendário de Viagens Internacionais 2026. Local: Sede Principal Bauru, às 19h30.', date: 'Hoje às 10:20', category: 'Convocação' },
      { id: 'ann-2', title: '🔧 MUTIRÃO DE MANUTENÇÃO DE BICILÍNDRICOS', content: 'Neste sábado teremos mutirão no elevador hidráulico para troca de fluidos, reapertos e lavagem detalhada das máquinas. Tragam seu óleo e filtros.', date: 'Ontem às 14:45', category: 'Manutenção' },
    ];
  });

  // ==========================================
  // CUSTOM STATES FOR NEW PAGES
  // ==========================================
  
  // Tri Store (Boutique) state
  const [cart, setCart] = useState<{ id: string; name: string; price: number; quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [storeSearch, setStoreSearch] = useState('');
  const [storeCategory, setStoreCategory] = useState('Todos');

  // YouTube interactive video player state
  const [playingVideoId, setPlayingVideoId] = useState('vid-1');
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(25);
  const [newCommentName, setNewCommentName] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [videoComments, setVideoComments] = useState<Record<string, { author: string; text: string; date: string }[]>>({
    'vid-1': [
      { author: 'Lobo Solitário', text: 'Ronco sensacional dos bicilíndricos! O asfalto tremeu.', date: 'Há 3 dias' },
      { author: 'Marcos Almeida', text: 'Perfeito esse comboio escalonado. Estarei no próximo passeio!', date: 'Há 5 dias' }
    ],
    'vid-2': [
      { author: 'Asfalto', text: 'Essas curvas exigem atenção redobrada. Parabéns capitão!', date: 'Há 2 semanas' },
      { author: 'Carla Custom', text: 'Dicas incríveis de contraesterço! Aprendi muito.', date: 'Há 2 semanas' }
    ],
    'vid-3': [
      { author: 'Coyote', text: 'Churrasqueira cantando e cerveja estalando! Apareçam.', date: 'Há 1 mês' }
    ],
    'vid-4': [
      { author: 'Condor', text: 'Orgulho gigante desse bando. Viagem que gravou o nome da nossa sede na América do Sul.', date: 'Há 2 meses' }
    ]
  });

  // Ouvidoria (Ombudsman) state
  const [ouvidoriaItems, setOuvidoriaItems] = useState<{ id: string; title: string; category: string; text: string; author: string; status: string; date: string; likes: number }[]>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('trielos_ouvidoria');
      if (cached) return JSON.parse(cached);
    }
    return [
      { id: 'ouv-1', title: 'Melhoria na iluminação do estacionamento da sede', category: 'Sugestão', text: 'Gostaria de sugerir a instalação de refletores LED adicionais próximo à área de manutenção, pois à noite fica muito escuro para analisar panes rápidas nas motos.', author: 'Piston', status: 'Respondida', date: 'Há 5 dias', likes: 6 },
      { id: 'ouv-2', title: 'Parceria com oficina mecânica de Bauru', category: 'Sugestão', text: 'Poderíamos tentar fechar um convênio ou desconto coletivo com a retífica local para pneus e alinhamento de bengalas. Beneficiaria a todos os irmãos e prósperos.', author: 'Visitante Custom', status: 'Em análise pela Diretoria', date: 'Há 2 dias', likes: 4 }
    ];
  });
  const [ouvTitle, setOuvTitle] = useState('');
  const [ouvCategory, setOuvCategory] = useState('Sugestão');
  const [ouvText, setOuvText] = useState('');
  const [ouvAuthor, setOuvAuthor] = useState('');

  // Administrative dashboard notice inputs
  const [newNoticeTitle, setNewNoticeTitle] = useState('');
  const [newNoticeCategory, setNewNoticeCategory] = useState('Convocação');
  const [newNoticeContent, setNewNoticeContent] = useState('');

  // Podcast interactive console state
  const [selectedPodIdx, setSelectedPodIdx] = useState(0);
  const [podPlaying, setPodPlaying] = useState(false);
  const [podTime, setPodTime] = useState(128); // seconds elapsed

  // Agenda Social states
  const [socialRSVPName, setSocialRSVPName] = useState('');
  const [confirmedSocialEvents, setConfirmedSocialEvents] = useState<Record<string, string[]>>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('trielos_social_rsvps');
      return cached ? JSON.parse(cached) : {};
    }
    return {};
  });

  // Agenda de Comboio dynamic active roster updates
  const [confirmedComboioRides, setConfirmedComboioRides] = useState<Record<string, string[]>>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('trielos_comboios_rsvps');
      return cached ? JSON.parse(cached) : {};
    }
    return {};
  });
  const [comboioName, setComboioName] = useState('');
  const [comboioBike, setComboioBike] = useState('');

  // ==========================================
  // CUSTOM STATE HANDLERS
  // ==========================================
  const handleAddToCart = (product: typeof STORE_PRODUCTS[0]) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { id: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === productId) {
          const newQty = item.quantity + delta;
          return { ...item, quantity: newQty < 1 ? 1 : newQty };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const handleCheckout = () => {
    alert("Pedido enviado! Os itens foram reservados na Tri Store física de Bauru para entrega no próximo churrasco do clube.");
    setCart([]);
    setIsCartOpen(false);
  };

  const handleSubmitOuvidoria = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ouvTitle.trim() || !ouvText.trim()) return;
    const newItem = {
      id: `ouv-${Date.now()}`,
      title: ouvTitle,
      category: ouvCategory,
      text: ouvText,
      author: ouvAuthor.trim() ? ouvAuthor : 'Anônimo',
      status: 'Em análise pela Diretoria',
      date: 'Há poucos instantes',
      likes: 0
    };
    const updated = [newItem, ...ouvidoriaItems];
    setOuvidoriaItems(updated);
    localStorage.setItem('trielos_ouvidoria', JSON.stringify(updated));
    setOuvTitle('');
    setOuvText('');
    setOuvAuthor('');
  };

  const handleLikeOuvidoria = (id: string) => {
    const updated = ouvidoriaItems.map(item => item.id === id ? { ...item, likes: item.likes + 1 } : item);
    setOuvidoriaItems(updated);
    localStorage.setItem('trielos_ouvidoria', JSON.stringify(updated));
  };

  const handleAddVideoComment = (e: React.FormEvent, videoId: string) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    const newComm = {
      author: newCommentName.trim() ? newCommentName : 'Estradeiro Anônimo',
      text: newCommentText,
      date: 'Há poucos instantes'
    };
    setVideoComments(prev => {
      const activeComm = prev[videoId] || [];
      return {
        ...prev,
        [videoId]: [newComm, ...activeComm]
      };
    });
    setNewCommentName('');
    setNewCommentText('');
  };

  const handleSocialRSVP = (eventId: string) => {
    if (!socialRSVPName.trim()) {
      alert("Por favor, digite seu Nome de Guerra para confirmar!");
      return;
    }
    setConfirmedSocialEvents(prev => {
      const current = prev[eventId] || [];
      let updated;
      if (current.includes(socialRSVPName)) {
        updated = current.filter(n => n !== socialRSVPName);
      } else {
        updated = [...current, socialRSVPName];
      }
      const newState = { ...prev, [eventId]: updated };
      localStorage.setItem('trielos_social_rsvps', JSON.stringify(newState));
      return newState;
    });
    setSocialRSVPName('');
  };

  const handleComboioRSVP = (rideId: string) => {
    if (!comboioName.trim()) {
      alert("Por favor, digite seu Nome de Guerra.");
      return;
    }
    setConfirmedComboioRides(prev => {
      const current = prev[rideId] || [];
      const formatted = `${comboioName}${comboioBike ? ` (${comboioBike})` : ''}`;
      let updated;
      if (current.some(item => item.startsWith(comboioName))) {
        updated = current.filter(item => !item.startsWith(comboioName));
      } else {
        updated = [...current, formatted];
      }
      const newState = { ...prev, [rideId]: updated };
      localStorage.setItem('trielos_comboios_rsvps', JSON.stringify(newState));
      return newState;
    });
    setComboioName('');
    setComboioBike('');
  };

  // Podcast real duration updates
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (podPlaying) {
      timer = setInterval(() => {
        setPodTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [podPlaying]);

  // Audio state
  const [engineOn, setEngineOn] = useState(false);
  const [throttle, setThrottle] = useState(0); // 0 to 1
  const engineRef = useRef<MotorcycleEngine | null>(null);

  // Radio state
  const [radioPlaying, setRadioPlaying] = useState(false);
  const [activeStationIdx, setActiveStationIdx] = useState(0);
  const [activeTrackIdx, setActiveTrackIdx] = useState(0);
  const [radioVolume, setRadioVolume] = useState(60);
  const [eqWaves, setEqWaves] = useState<number[]>([40, 20, 70, 50, 80, 45, 90, 60, 30, 50]);

  // Ride confirms state
  const [confirmedRides, setConfirmedRides] = useState<Record<string, boolean>>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('trielos_rides_confirmed');
      return cached ? JSON.parse(cached) : {};
    }
    return {};
  });
  const [rideAttendeesNames, setRideAttendeesNames] = useState<Record<string, string[]>>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('trielos_rides_attendees');
      return cached ? JSON.parse(cached) : {};
    }
    return {};
  });
  const [passengerName, setPassengerName] = useState('');
  const [passengerBike, setPassengerBike] = useState('');

  // Mural posts state
  const [muralLogs, setMuralLogs] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('trielos_mural');
      return cached ? JSON.parse(cached) : INITIAL_MESSAGES;
    }
    return INITIAL_MESSAGES;
  });
  const [muralAuthor, setMuralAuthor] = useState('');
  const [muralRole, setMuralRole] = useState('Próspero');
  const [muralText, setMuralText] = useState('');
  const [muralStamp, setMuralStamp] = useState('Liberdade');

  // Application to MC model
  const [applicantName, setApplicantName] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('trielos_applicant_name') || '';
    }
    return '';
  });
  const [applicantAge, setApplicantAge] = useState('');
  const [applicantBike, setApplicantBike] = useState('');
  const [applicantCity, setApplicantCity] = useState('');
  const [applicantMotive, setApplicantMotive] = useState('');
  const [applicantStatus, setApplicantStatus] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('trielos_applicant_status');
    }
    return null;
  });

  // Quiz state
  const [currentQuizQIdx, setCurrentQuizQIdx] = useState(0);
  const [selectedQuizOp, setSelectedQuizOp] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [approvedBadge, setApprovedBadge] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('trielos_quiz_badge') === 'true';
    }
    return false;
  });

  // Interactive Logo Explain
  const [selectedLogoPart, setSelectedLogoPart] = useState<string | null>(null);

  // Equalizer simulator
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (radioPlaying) {
      interval = setInterval(() => {
        setEqWaves(prev => prev.map(() => Math.floor(Math.random() * 85) + 15));
      }, 150);
    } else {
      const timer = setTimeout(() => {
        setEqWaves([10, 10, 10, 10, 10, 10, 10, 10, 10, 10]);
      }, 0);
      return () => clearTimeout(timer);
    }
    return () => clearInterval(interval);
  }, [radioPlaying]);

  // Audio engine init/destroy
  useEffect(() => {
    engineRef.current = new MotorcycleEngine();
    return () => {
      engineRef.current?.stop();
    };
  }, []);

  // Handle engine sound trigger
  const handleEngineToggle = () => {
    if (!engineRef.current) return;
    if (engineOn) {
      engineRef.current.stop();
      setEngineOn(false);
      setThrottle(0);
    } else {
      // Radio off first to hear that engine clear!
      setRadioPlaying(false);
      engineRef.current.start();
      setEngineOn(true);
    }
  };

  const handleThrottleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setThrottle(val);
    if (engineRef.current && engineOn) {
      engineRef.current.setThrottle(val);
    }
  };

  // Turn throttle off slowly on mouse release
  const releaseThrottle = () => {
    if (!engineOn) return;
    const interval = setInterval(() => {
      setThrottle(prev => {
        if (prev <= 0.05) {
          clearInterval(interval);
          if (engineRef.current) engineRef.current.setThrottle(0);
          return 0;
        }
        const newVal = prev - 0.15;
        if (engineRef.current) engineRef.current.setThrottle(newVal);
        return newVal;
      });
    }, 45);
  };

  // Ride action
  const handleConfirmRide = (rideId: string) => {
    if (!passengerName.trim()) {
      alert("Por favor, digite seu Nome de Guerra para entrar no comboio!");
      return;
    }

    const currentConfirmed = { ...confirmedRides };
    const attendees = { ...rideAttendeesNames };

    const isConfirmed = !!currentConfirmed[rideId];
    if (isConfirmed) {
      // Remove
      currentConfirmed[rideId] = false;
      if (attendees[rideId]) {
        attendees[rideId] = attendees[rideId].filter(n => n !== passengerName);
      }
    } else {
      // Add
      currentConfirmed[rideId] = true;
      if (!attendees[rideId]) attendees[rideId] = [];
      const bikeDetail = passengerBike ? ` (${passengerBike})` : '';
      attendees[rideId].push(`${passengerName}${bikeDetail}`);
    }

    setConfirmedRides(currentConfirmed);
    setRideAttendeesNames(attendees);

    localStorage.setItem('trielos_rides_confirmed', JSON.stringify(currentConfirmed));
    localStorage.setItem('trielos_rides_attendees', JSON.stringify(attendees));
    setPassengerName('');
    setPassengerBike('');
  };

  // Mural Submission
  const handleSubmitMural = (e: React.FormEvent) => {
    e.preventDefault();
    if (!muralAuthor.trim() || !muralText.trim()) return;

    const newPost = {
      id: Date.now().toString(),
      author: muralAuthor,
      role: muralRole,
      text: muralText,
      stamp: muralStamp,
      fists: 1,
      date: "Há poucos instantes"
    };

    const updated = [newPost, ...muralLogs];
    setMuralLogs(updated);
    localStorage.setItem('trielos_mural', JSON.stringify(updated));

    setMuralAuthor('');
    setMuralText('');
  };

  const handleBumpFist = (id: string) => {
    const updated = muralLogs.map(post => {
      if (post.id === id) {
        return { ...post, fists: (post.fists || 0) + 1 };
      }
      return post;
    });
    setMuralLogs(updated);
    localStorage.setItem('trielos_mural', JSON.stringify(updated));
  };

  const handleDeleteMural = (id: string) => {
    const updated = muralLogs.filter(post => post.id !== id);
    setMuralLogs(updated);
    localStorage.setItem('trielos_mural', JSON.stringify(updated));
  };

  // Sede Join Request
  const handleSedeApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !applicantBike.trim()) return;

    const statusMsg = "PENDENTE - Aguardando validação do Sargento de Armas para triagem.";
    setApplicantStatus(statusMsg);
    localStorage.setItem('trielos_applicant_status', statusMsg);
    localStorage.setItem('trielos_applicant_name', applicantName);
  };

  const cancelApplication = () => {
    setApplicantStatus(null);
    setApplicantName('');
    setApplicantAge('');
    setApplicantBike('');
    setApplicantCity('');
    setApplicantMotive('');
    localStorage.removeItem('trielos_applicant_status');
    localStorage.removeItem('trielos_applicant_name');
  };

  // Quiz evaluation
  const handleQuizAnswer = () => {
    if (selectedQuizOp === null) return;

    const isCorrect = QUIZ_QUESTIONS[currentQuizQIdx].answer === selectedQuizOp;
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }

    if (currentQuizQIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentQuizQIdx(prev => prev + 1);
      setSelectedQuizOp(null);
    } else {
      // finish quiz
      setQuizFinished(true);
      const totalCorrect = isCorrect ? quizScore + 1 : quizScore;
      if (totalCorrect === QUIZ_QUESTIONS.length) {
        setApprovedBadge(true);
        localStorage.setItem('trielos_quiz_badge', 'true');
      }
    }
  };

  const restartQuiz = () => {
    setCurrentQuizQIdx(0);
    setSelectedQuizOp(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  // Radio Actions
  const handleRadioToggle = () => {
    if (!radioPlaying && engineOn) {
      // kill engine to enjoy rock!
      engineRef.current?.stop();
      setEngineOn(false);
      setThrottle(0);
    }
    setRadioPlaying(prev => !prev);
  };

  const changeStation = (dir: 'next' | 'prev') => {
    let nextIdx = activeStationIdx;
    if (dir === 'next') {
      nextIdx = (activeStationIdx + 1) % MUSIC_STATIONS.length;
    } else {
      nextIdx = (activeStationIdx - 1 + MUSIC_STATIONS.length) % MUSIC_STATIONS.length;
    }
    setActiveStationIdx(nextIdx);
    setActiveTrackIdx(0);
  };

  const changeTrack = () => {
    const station = MUSIC_STATIONS[activeStationIdx];
    setActiveTrackIdx((activeTrackIdx + 1) % station.tracks.length);
  };

  // Boot engine and go to inside
  const handleBootPortal = () => {
    // Turn engine effect on!
    if (!engineOn && engineRef.current) {
      engineRef.current.start();
      setEngineOn(true);
    }
    setHasStarted(true);
  };

  return (
    <div className="flex-1 flex flex-col bg-neutral-900 bg-asphalt min-h-screen selection:bg-amber-600 selection:text-white" id="main-frame">
      <AnimatePresence mode="wait">
        {!hasStarted ? (
          // ==========================================
          // HERO/LANDING SCREEN (PÁGINA PRINCIPAL)
          // ==========================================
          <motion.div 
            key="landing"
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="flex-1 flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden bg-white"
            id="landing-screen"
          >
            {/* Elegant light-themed clean overlay */}
            <div className="absolute inset-0 pointer-events-none z-0">
              <div className="absolute top-[5%] left-[10%] w-[350px] h-[350px] bg-amber-500/5 rounded-full blur-[100px]" />
              <div className="absolute bottom-[5%] right-[10%] w-[350px] h-[350px] bg-amber-600/5 rounded-full blur-[100px]" />
            </div>

            <div className="max-w-xl w-full text-center z-10 flex flex-col items-center" id="landing-container">
              {/* Title */}
              <div className="text-center mb-1" id="landing-title-block">
                <h1 className="text-5xl md:text-7xl font-sans tracking-tight uppercase leading-none font-black text-transparent bg-clip-text bg-gradient-to-b from-neutral-950 via-neutral-800 to-neutral-700 max-w-xl mb-2 drop-shadow-sm" id="landing-title">
                  TRIELOS
                </h1>
                <div className="flex items-center justify-center gap-2" id="landing-subtitle-block">
                  <span className="h-px w-6 bg-amber-600/50" />
                  <h2 className="text-sm md:text-base font-oswald text-amber-600 tracking-[0.3em] uppercase font-heavy">
                    MOTO CLUBE
                  </h2>
                  <span className="h-px w-6 bg-amber-600/50" />
                </div>
              </div>

              {/* OFFICIAL EMPLEMBRASÃO DISPLAY - UNCUT (SEM CORTES) */}
              <motion.div 
                className="relative w-full max-w-[280px] xs:max-w-[320px] md:max-w-[420px] aspect-square flex items-center justify-center p-0 group"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.6 }}
                id="emblem-medallion"
              >
                {/* Main patch image displayed whole without round cuts */}
                <img 
                  src="/images/trielos_mc_emblem.jpg" 
                  alt="Brasão Oficial Trielos MC" 
                  className="w-full h-full object-contain transition-all duration-500 pointer-events-none drop-shadow-xl"
                  referrerPolicy="no-referrer"
                  id="brasao-img"
                />
              </motion.div>

              {/* Slogan */}
              <p className="text-neutral-800 font-mono font-bold tracking-[0.2em] text-sm md:text-base max-w-md mt-6 mb-8 uppercase" id="landing-description">
                IRMANDADE • LEALDADE • ESTRADA
              </p>

              {/* STARTER INICIAR BUTTON */}
              <motion.button
                onClick={handleBootPortal}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                className="relative bg-neutral-950 text-amber-500 border border-neutral-900 px-10 py-5 rounded-lg font-oswald text-xl tracking-[0.15em] font-bold uppercase cursor-pointer overflow-hidden group shadow-[0_4px_25px_rgba(0,0,0,0.15)] hover:shadow-[0_4px_30px_rgba(217,119,6,0.3)] transition-all duration-300"
                id="iniciar-btn"
              >
                {/* Burning effect */}
                <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none" />
                
                <span className="flex items-center gap-3 relative z-10 font-bold">
                  <Flame className="w-5 h-5 fill-neutral-950 animate-pulse text-neutral-950" />
                  ENTRAR
                  <ChevronRight className="w-5 h-5 stroke-[2.5]" />
                </span>
              </motion.button>

              <p className="text-[10px] font-mono text-neutral-600 uppercase tracking-widest mt-6" id="audio-notice">
                🔊 CLIQUE PARA RUGIR O MOTOR V-TWIN ORIGINAL DO CLUBE
              </p>
            </div>
          </motion.div>
        ) : (
          // ==========================================
          // INSIDE THE TRIELOS MC PORTAL
          // ==========================================
          <motion.div 
            key="portal"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 flex flex-col md:flex-row min-h-screen"
            id="portal-view"
          >
            {/* BACKDROP OVERLAY FOR MOBILE SIDEBAR */}
            {isMenuOpen && (
              <div 
                className="fixed inset-0 bg-neutral-950/80 backdrop-blur-xs z-40 md:hidden transition-opacity duration-300"
                onClick={() => setIsMenuOpen(false)}
                id="sidebar-overlay"
              />
            )}

            {/* THE SIDEBAR / ROAD CONTROLLER GRID */}
            <aside 
              className={`fixed md:static inset-y-0 left-0 z-50 w-80 bg-neutral-950 border-r border-neutral-800 flex flex-col shrink-0 transition-transform duration-300 md:translate-x-0 ${
                isMenuOpen ? 'translate-x-0' : '-translate-x-full'
              }`}
              id="portal-sidebar"
            >
              {/* Small Header */}
              <div className="p-6 border-b border-neutral-800 flex items-center justify-between" id="sidebar-header">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border border-amber-600/30 overflow-hidden shrink-0">
                    <img 
                      src="/images/trielos_mc_emblem.jpg" 
                      alt="Brasão" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
                
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={() => {
                      setIsLoggedIn(false);
                      setHasStarted(false);
                      setIsMenuOpen(false);
                      if (typeof window !== 'undefined') {
                        localStorage.removeItem('trielos_logged_in');
                      }
                    }} 
                    className="p-1.5 text-neutral-500 hover:text-amber-500 rounded bg-neutral-900 border border-neutral-800/80 cursor-pointer" 
                    title="Sair / Desconectar"
                    id="sair-portal-btn"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>

                  <button 
                    onClick={() => setIsMenuOpen(false)} 
                    className="md:hidden p-1.5 text-neutral-500 hover:text-amber-500 rounded bg-neutral-900 border border-neutral-800/80 cursor-pointer" 
                    title="Fechar Menu"
                    id="fechar-menu-btn"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* NAVIGATION TABS MENU (Colete Pockets) */}
              <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto" id="portal-nav">
                <button
                  onClick={() => { setActiveTab('lousa'); setIsMenuOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-oswald tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                    activeTab === 'lousa' 
                      ? 'bg-amber-600 text-neutral-950 font-bold shadow-md shadow-amber-600/10' 
                      : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100'
                  }`}
                  id="tab-lousa-btn"
                >
                  <span className="flex items-center gap-2">
                    <HomeIcon className="w-3.5 h-3.5 text-inherit" />
                    INÍCIO
                  </span>
                  <span className="text-[9px] font-mono px-1 py-0.5 bg-black/20 rounded font-bold">HUB</span>
                </button>

                <button
                  onClick={() => { setActiveTab('comboios'); setIsMenuOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-oswald tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                    activeTab === 'comboios' 
                      ? 'bg-amber-600 text-neutral-950 font-bold shadow-md shadow-amber-600/10' 
                      : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100'
                  }`}
                  id="tab-comboios-btn"
                >
                  <span className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-inherit" />
                    AGENDA DE COMBOIO
                  </span>
                  <span className="text-[9px] font-mono px-1 py-0.5 bg-neutral-800 text-amber-500 rounded font-bold">ESTRADA</span>
                </button>

                <button
                  onClick={() => { setActiveTab('agendaSocial'); setIsMenuOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-oswald tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                    activeTab === 'agendaSocial' 
                      ? 'bg-amber-600 text-neutral-950 font-bold shadow-md shadow-amber-600/10' 
                      : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100'
                  }`}
                  id="tab-agenda-social-btn"
                >
                  <span className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-inherit" />
                    AGENDA SOCIAL
                  </span>
                  <span className="text-[9px] font-mono px-1 py-0.5 bg-black/20 rounded font-bold">SEDE</span>
                </button>

                <button
                  onClick={() => { setActiveTab('triStore'); setIsMenuOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-oswald tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                    activeTab === 'triStore' 
                      ? 'bg-amber-600 text-neutral-950 font-bold shadow-md shadow-amber-600/10' 
                      : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100'
                  }`}
                  id="tab-tristore-btn"
                >
                  <span className="flex items-center gap-2">
                    <ShoppingBag className="w-3.5 h-3.5 text-inherit" />
                    TRI STORE
                  </span>
                  {cart.length > 0 ? (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 bg-red-600 text-white rounded-full font-bold animate-pulse">
                      {cart.reduce((s, i) => s + i.quantity, 0)}
                    </span>
                  ) : (
                    <span className="text-[9px] font-mono px-1 py-0.5 bg-black/20 rounded font-bold">LOJA</span>
                  )}
                </button>

                <button
                  onClick={() => { setActiveTab('youtube'); setIsMenuOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-oswald tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                    activeTab === 'youtube' 
                      ? 'bg-amber-600 text-neutral-950 font-bold shadow-md shadow-amber-600/10' 
                      : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100'
                  }`}
                  id="tab-youtube-btn"
                >
                  <span className="flex items-center gap-2">
                    <Video className="w-3.5 h-3.5 text-inherit" />
                    YOUTUBE
                  </span>
                  <span className="text-[9px] font-mono px-1 py-0.5 bg-black/20 rounded font-bold">VÍDEOS</span>
                </button>

                <button
                  onClick={() => { setActiveTab('ouvidoria'); setIsMenuOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-oswald tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                    activeTab === 'ouvidoria' 
                      ? 'bg-amber-600 text-neutral-950 font-bold shadow-md shadow-amber-600/10' 
                      : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100'
                  }`}
                  id="tab-ouvidoria-btn"
                >
                  <span className="flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-inherit" />
                    OUVIDORIA
                  </span>
                  <span className="text-[9px] font-mono px-1 py-0.5 bg-black/20 rounded font-bold">SUPORTE</span>
                </button>

                <button
                  onClick={() => { setActiveTab('podcast'); setIsMenuOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-oswald tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                    activeTab === 'podcast' 
                      ? 'bg-amber-600 text-neutral-950 font-bold shadow-md shadow-amber-600/10' 
                      : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100'
                  }`}
                  id="tab-podcast-btn"
                >
                  <span className="flex items-center gap-2">
                    <Headphones className="w-3.5 h-3.5 text-inherit" />
                    PODCAST
                  </span>
                  <span className="text-[9px] font-mono px-1 py-0.5 bg-black/20 rounded font-bold">POD</span>
                </button>

                <button
                  onClick={() => { setActiveTab('diretoria'); setIsMenuOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-oswald tracking-widest uppercase transition-all duration-200 cursor-pointer border ${
                    activeTab === 'diretoria' 
                      ? 'bg-amber-600 text-neutral-950 font-bold border-amber-550 shadow-md shadow-amber-600/10' 
                      : 'text-amber-500/80 hover:text-amber-400 bg-amber-500/5 hover:bg-amber-500/10 border-amber-500/20'
                  }`}
                  id="tab-diretoria-btn"
                >
                  <span className="flex items-center gap-2 font-bold">
                    <Lock className="w-3.5 h-3.5 text-inherit stroke-[2.5]" />
                    ÁREA RESTRITA
                  </span>
                  {isLoggedIn ? (
                    <span className="text-[9px] font-mono px-1 py-0.5 bg-green-500/20 text-green-400 border border-green-500/30 rounded font-bold">MUTADO</span>
                  ) : (
                    <span className="text-[9px] font-mono px-1 py-0.5 bg-neutral-950/60 text-amber-500 border border-amber-500/30 rounded font-bold">LOGAR</span>
                  )}
                </button>
              </nav>
            </aside>

            {/* THE MAIN INTERACTIVE CONTAINER */}
            <main className="flex-1 flex flex-col min-w-0" id="portal-main">
              {/* TOP HUB STATUS BAR */}
              <div className="bg-neutral-950 border-b border-neutral-800 h-16 px-6 flex items-center justify-between text-xs font-mono" id="main-top-navbar">
                <div className="flex items-center gap-3">
                  {/* MOBILE HAMBURGER / SANDWICH MENU BUTTON */}
                  <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="md:hidden flex items-center justify-center p-2 text-amber-500 hover:text-amber-400 bg-neutral-900 border border-neutral-800 rounded cursor-pointer transition-colors active:scale-95"
                    title="Menu Principal"
                    id="mobile-sandwich-menu-btn"
                  >
                    <Menu className="w-4 h-4" />
                  </button>

                  <span className="text-neutral-400 text-[11px] sm:text-xs">PROVEDOR: <strong className="text-amber-500">TRIELOS</strong></span>
                  <span className="hidden sm:inline text-neutral-600">|</span>
                  <span className="hidden sm:inline text-neutral-400">DIRETORIA: <span className="text-amber-500 font-bold">TRIELOS V-TWIN</span></span>
                </div>
                
                {approvedBadge && (
                  <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-500 px-2.5 py-1 rounded shadow-lg shadow-amber-500/5 whitespace-nowrap" id="approved-badge">
                    <Award className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span className="hidden sm:inline">Rider Oficial Aprovado</span>
                    <span className="sm:hidden font-bold">APROVADO</span>
                  </div>
                )}
              </div>

              {/* VIEW SWITCHER PLATFORM */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8" id="view-portal-outlet">
                <AnimatePresence mode="wait">
                  {/* TAB 1: LOUSA DA SEDE (DASHBOARD) */}
                  {activeTab === 'lousa' && (
                    <motion.div
                      key="tab-lousa"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6 max-w-4xl"
                      id="view-lousa"
                    >
                      {/* Welcome Banner */}
                      <div className="relative p-6 md:p-8 rounded-xl bg-gradient-to-r from-neutral-950 to-neutral-900 border border-neutral-800 overflow-hidden" id="dashboard-hero">
                        <div className="absolute right-0 bottom-0 pointer-events-none opacity-5 w-48 h-48 sm:w-64 sm:h-64">
                          <Skull className="w-full h-full text-white" />
                        </div>

                        <div className="relative z-10 space-y-3">
                          <span className="px-2.5 py-1 bg-amber-600/10 border border-amber-600/30 text-amber-500 text-[10px] uppercase font-mono tracking-widest rounded-lg">
                            Doutrina das Duas Rodas
                          </span>
                          <h1 className="text-3xl md:text-4xl font-oswald font-extrabold tracking-wider text-neutral-100 uppercase">
                            BEM-VINDO À SEDE VIRTUAL DO TRIELOS MC
                          </h1>
                          <p className="text-neutral-400 text-sm max-w-2xl leading-relaxed">
                            Aqui organizamos nossos roteiros oficiais de viagens, garantimos o alinhamento das regras clássicas de asfalto, registramos a história de nosso capitulado e postamos as relíquias de viagens passadas. No Trielos, o asfalto é nossa pátria.
                          </p>
                        </div>
                      </div>

                      {/* LIVE FEED: MURAL DE RECOMENDAÇÕES DA DIRETORIA */}
                      <div className="space-y-3.5" id="dynamic-announcements-section">
                        <div className="flex items-center justify-between" id="ann-list-header-row">
                          <h3 className="text-lg font-oswald text-amber-500 tracking-widest uppercase font-bold flex items-center gap-2">
                            <Shield className="w-4 h-4" /> MURAL DE COMUNICADOS OFICIAIS
                          </h3>
                          <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">DIRETORIA V-TWIN</span>
                        </div>

                        {announcements.length === 0 ? (
                          <div className="p-6 bg-neutral-950 border border-neutral-900 rounded-xl text-center text-xs font-mono text-neutral-500 uppercase">
                            Nenhum comunicado da diretoria afixado na lousa. Estrada limpa.
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="announcements-wall-feed">
                            {announcements.map((ann) => (
                              <div 
                                key={ann.id} 
                                className="p-5 rounded-xl bg-neutral-950 hover:bg-neutral-950/80 border border-neutral-850/80 hover:border-amber-500/30 transition-all flex flex-col justify-between space-y-3"
                              >
                                <div className="space-y-2">
                                  <div className="flex justify-between items-start gap-2">
                                    <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[9px] font-mono font-bold uppercase rounded">
                                      {ann.category}
                                    </span>
                                    <span className="text-[9px] font-mono text-neutral-500">{ann.date}</span>
                                  </div>
                                  <h4 className="text-xs sm:text-sm font-oswald font-extrabold text-neutral-200 tracking-wide uppercase">
                                    {ann.title}
                                  </h4>
                                  <p className="text-xs text-neutral-450 leading-relaxed font-sans font-medium whitespace-pre-wrap">
                                    {ann.content}
                                  </p>
                                </div>
                                <div className="text-[9px] font-mono text-neutral-650 flex items-center justify-between border-t border-neutral-900/80 pt-2.5 uppercase">
                                  <span>ELISSÃO DO COLETE ADMINISTRADOR</span>
                                  <span className="text-amber-500 font-bold flex items-center gap-1">✔ HOMOLOGADO</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* DIRECTORY OPTIONS GRID */}
                      <div className="space-y-3" id="lobby-quick-directory-options">
                        <h3 className="text-lg font-oswald text-amber-500 tracking-widest uppercase font-bold">
                          DIRETÓRIO DO PORTAL - OPÇÕES EXCLUSIVAS
                        </h3>
                        
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                          <button
                            onClick={() => setActiveTab('comboios')}
                            className="bg-neutral-950 border border-neutral-800 p-5 rounded-xl uppercase text-left group hover:border-amber-600 transition-all cursor-pointer shadow-md flex flex-col justify-between h-28"
                          >
                            <Calendar className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                            <div className="space-y-0.5">
                              <span className="text-xs font-oswald font-extrabold text-neutral-100 uppercase tracking-widest block">
                                AGENDA DE COMBOIO
                              </span>
                              <span className="text-[9px] font-mono text-neutral-500 lowercase block">
                                ver viagens & confirmar presença
                              </span>
                            </div>
                          </button>

                          <button
                            onClick={() => setActiveTab('agendaSocial')}
                            className="bg-neutral-950 border border-neutral-800 p-5 rounded-xl uppercase text-left group hover:border-amber-600 transition-all cursor-pointer shadow-md flex flex-col justify-between h-28"
                          >
                            <Users className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                            <div className="space-y-0.5">
                              <span className="text-xs font-oswald font-extrabold text-neutral-100 uppercase tracking-widest block">
                                AGENDA SOCIAL
                              </span>
                              <span className="text-[9px] font-mono text-neutral-500 lowercase block">
                                costelão de chão & encontros
                              </span>
                            </div>
                          </button>

                          <button
                            onClick={() => setActiveTab('triStore')}
                            className="bg-neutral-950 border border-neutral-800 p-5 rounded-xl uppercase text-left group hover:border-amber-600 transition-all cursor-pointer shadow-md flex flex-col justify-between h-28"
                          >
                            <ShoppingBag className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                            <div className="space-y-0.5">
                              <span className="text-xs font-oswald font-extrabold text-neutral-100 uppercase tracking-widest block">
                                TRI STORE
                              </span>
                              <span className="text-[9px] font-mono text-neutral-500 lowercase block">
                                boutique oficial & patches
                              </span>
                            </div>
                          </button>

                          <button
                            onClick={() => setActiveTab('youtube')}
                            className="bg-neutral-950 border border-neutral-800 p-5 rounded-xl uppercase text-left group hover:border-amber-600 transition-all cursor-pointer shadow-md flex flex-col justify-between h-28"
                          >
                            <Video className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                            <div className="space-y-0.5">
                              <span className="text-xs font-oswald font-extrabold text-neutral-100 uppercase tracking-widest block">
                                YOUTUBE
                              </span>
                              <span className="text-[9px] font-mono text-neutral-500 lowercase block">
                                vídeos oficiais de viagens
                              </span>
                            </div>
                          </button>

                          <button
                            onClick={() => setActiveTab('ouvidoria')}
                            className="bg-neutral-950 border border-neutral-800 p-5 rounded-xl uppercase text-left group hover:border-amber-600 transition-all cursor-pointer shadow-md flex flex-col justify-between h-28"
                          >
                            <MessageSquare className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                            <div className="space-y-0.5">
                              <span className="text-xs font-oswald font-extrabold text-neutral-100 uppercase tracking-widest block">
                                OUVIDORIA
                              </span>
                              <span className="text-[9px] font-mono text-neutral-500 lowercase block">
                                sugestões & elogios privados
                              </span>
                            </div>
                          </button>

                          <button
                            onClick={() => setActiveTab('podcast')}
                            className="bg-neutral-950 border border-neutral-800 p-5 rounded-xl uppercase text-left group hover:border-amber-600 transition-all cursor-pointer shadow-md flex flex-col justify-between h-28"
                          >
                            <Headphones className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                            <div className="space-y-0.5">
                              <span className="text-xs font-oswald font-extrabold text-neutral-100 uppercase tracking-widest block">
                                PODCAST
                              </span>
                              <span className="text-[9px] font-mono text-neutral-500 lowercase block">
                                ouvir estrada cast da sede
                              </span>
                            </div>
                          </button>
                        </div>
                      </div>

                      {/* Tri-elos Mantra */}
                      <div className="space-y-3">
                        <h3 className="text-lg font-oswald text-amber-500 tracking-widest uppercase font-bold">
                          OS TRÊS ELOS DA CORRENTE
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="corrente-three-links">
                          <div className="p-5 bg-neutral-950 border border-neutral-800 rounded-lg space-y-2.5 shadow-md">
                            <div className="flex items-center gap-3">
                              <span className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center font-mono font-bold text-sm border border-amber-500/20">
                                01
                              </span>
                              <h4 className="font-oswald font-extrabold text-base tracking-widest text-neutral-100 uppercase">
                                RESPEITO
                              </h4>
                            </div>
                            <p className="text-xs text-neutral-400 leading-relaxed">
                              Ao escudo, à idade de colete, à estrada de cada irmão e às cores de outros clubes legítimos. O respeito rege a ordem de pilotagem e a ordem da mesa de debates.
                            </p>
                          </div>

                          <div className="p-5 bg-neutral-950 border border-neutral-800 rounded-lg space-y-2.5 shadow-md">
                            <div className="flex items-center gap-3">
                              <span className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center font-mono font-bold text-sm border border-amber-500/20">
                                02
                              </span>
                              <h4 className="font-oswald font-extrabold text-base tracking-widest text-neutral-100 uppercase">
                                LEALDADE
                              </h4>
                            </div>
                            <p className="text-xs text-neutral-400 leading-relaxed">
                              Lealdade intransigente à diretoria constituída, ao regimento e aos irmãos. O que é debatido na assembleia fechada jamais cruza o portão da nossa sede.
                            </p>
                          </div>

                          <div className="p-5 bg-neutral-950 border border-neutral-800 rounded-lg space-y-2.5 shadow-md">
                            <div className="flex items-center gap-3">
                              <span className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center font-mono font-bold text-sm border border-amber-500/20">
                                03
                              </span>
                              <h4 className="font-oswald font-extrabold text-base tracking-widest text-neutral-100 uppercase">
                                IRMANDADE
                              </h4>
                            </div>
                            <p className="text-xs text-neutral-400 leading-relaxed">
                              Nenhum Trielos cai ou dorme na estrada ao desamparo. A união vai de socorrer uma relação de corrente estourada na pane à solidariedade familiar na cidade.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Interactive Section: Brasão detail explain & Highway Radio */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="dashboard-interactive-row">
                        {/* Interactive Logo Explain */}
                        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-6 flex flex-col justify-between" id="logo-detail-card">
                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <Shield className="w-5 h-5 text-amber-500" />
                              <h3 className="font-oswald font-extrabold text-base tracking-widest uppercase text-neutral-100">
                                INTERPRETADOR DO BRASÃO
                              </h3>
                            </div>
                            <p className="text-xs text-neutral-400">
                              Clique em um dos componentes clássicos de nosso brasão oficial para revelar seu significado e responsabilidade sob o estatuto.
                            </p>

                            <div className="block sm:flex flex-wrap gap-2 pt-2 space-y-2 sm:space-y-0" id="components-anchors">
                              <button 
                                onClick={() => setSelectedLogoPart('links')}
                                className={`px-2.5 py-1 text-[11px] font-mono border rounded cursor-pointer transition-all ${
                                  selectedLogoPart === 'links' 
                                    ? 'bg-amber-500/20 text-amber-500 border-amber-500' 
                                    : 'border-neutral-800 text-neutral-400 hover:border-neutral-700'
                                }`}
                              >
                                ⛓️ Três Elos de Aço
                              </button>
                              <button 
                                onClick={() => setSelectedLogoPart('caveira')}
                                className={`px-2.5 py-1 text-[11px] font-mono border rounded cursor-pointer transition-all ${
                                  selectedLogoPart === 'caveira' 
                                    ? 'bg-amber-500/20 text-amber-500 border-amber-500' 
                                    : 'border-neutral-800 text-neutral-400 hover:border-neutral-700'
                                }`}
                              >
                                💀 Caveira & Pistões
                              </button>
                              <button 
                                onClick={() => setSelectedLogoPart('mc')}
                                className={`px-2.5 py-1 text-[11px] font-mono border rounded cursor-pointer transition-all ${
                                  selectedLogoPart === 'mc' 
                                    ? 'bg-amber-500/20 text-amber-500 border-amber-500' 
                                    : 'border-neutral-800 text-neutral-400 hover:border-neutral-700'
                                }`}
                              >
                                🏷️ Tarjeta M.C.
                              </button>
                            </div>

                            <AnimatePresence mode="wait">
                              {selectedLogoPart && (
                                <motion.div 
                                  initial={{ opacity: 0, y: 5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -5 }}
                                  className="mt-4 p-3 bg-neutral-900 border border-neutral-800 rounded font-mono text-xs text-neutral-300"
                                  id="part-desc"
                                >
                                  {selectedLogoPart === 'links' && (
                                    <>
                                      <strong className="text-amber-500">TRÊS ELOS INTEGRADOS:</strong> Localizados no miolo central das asas. Representam as três virtudes cardinais do clube (Respeito, Lealdade e Irmandade). O aço reforça que as alianças não se rompem em tempos difíceis.
                                    </>
                                  )}
                                  {selectedLogoPart === 'caveira' && (
                                    <>
                                      <strong className="text-amber-500">CAVEIRA MECÂNICA:</strong> Lembra que sob a pele somos todos iguais (sem raça, classe social ou religião). Os pistões em cruz (V-Twin) celebram o amor fiel à mecânica e engenharia de precisão que nos move pela estrada.
                                    </>
                                  )}
                                  {selectedLogoPart === 'mc' && (
                                    <>
                                      <strong className="text-amber-500">TARJETA M.C. (MOTO CLUBE):</strong> É o retângulo de identificação oficial costurado no flanco do braço ou colete. Confirma que somos um Moto Clube tradicional e de conduta íntegra, e não uma facção ou associação recreativa.
                                    </>
                                  )}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          <div className="pt-4 mt-4 border-t border-neutral-800/80 flex items-center gap-3">
                            <span className="text-[10px] font-mono text-neutral-500">Status do brasão:</span>
                            <span className="text-[10px] font-mono bg-green-500/10 border border-green-500/20 text-green-500 px-1.5 py-0.5 rounded uppercase">Regularizado</span>
                          </div>
                        </div>

                        {/* RÁDIO ROCK DA ESTRADA */}
                        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-6 flex flex-col justify-between relative overflow-hidden" id="highway-radio-box">
                          <div className="absolute right-[-10px] top-[-10px] opacity-10 pointer-events-none">
                            <Radio className="w-32 h-32 text-amber-500" />
                          </div>

                          <div className="space-y-4 relative z-10">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Radio className="w-5 h-5 text-amber-500 animate-pulse" />
                                <h3 className="font-oswald font-extrabold text-base tracking-widest uppercase text-neutral-100">
                                  RÁDIO DA ESTRADA
                                </h3>
                              </div>
                              <span className="text-[10px] font-mono text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 uppercase animate-pulse">
                                {radioPlaying ? 'PLAYING LIVE' : 'FM OFF'}
                              </span>
                            </div>

                            {/* Player Display Container */}
                            <div className="p-3 bg-neutral-900 border border-neutral-800 rounded-lg space-y-2.5">
                              <div className="flex justify-between items-start text-xs font-mono">
                                <div>
                                  <div className="text-[10px] text-neutral-500">ESTAÇÃO SELECIONADA</div>
                                  <div className="text-neutral-200 font-bold">{MUSIC_STATIONS[activeStationIdx].name}</div>
                                  <div className="text-[9px] text-amber-500">{MUSIC_STATIONS[activeStationIdx].freq} · {MUSIC_STATIONS[activeStationIdx].desc}</div>
                                </div>
                                <span className="text-[11px] font-mono px-1.5 py-0.5 bg-neutral-950 rounded border border-neutral-850 text-neutral-400">
                                  MP3 STREAM
                                </span>
                              </div>

                              <div className="bg-neutral-950 px-3 py-2 border border-neutral-850 rounded">
                                <span className="text-[9px] font-mono text-neutral-500 block uppercase">Tocando agora:</span>
                                <span className="text-xs font-mono text-amber-500 tracking-wider font-bold block animate-pulse">
                                  🎵 {MUSIC_STATIONS[activeStationIdx].tracks[activeTrackIdx]}
                                </span>
                              </div>

                              {/* Simulated Equalizer Wavebars */}
                              <div className="flex items-end justify-center gap-1.5 h-8 pt-1" id="audio-equalizer">
                                {eqWaves.map((height, i) => (
                                  <motion.span 
                                    key={i} 
                                    animate={{ height: `${height}%` }}
                                    transition={{ duration: 0.15 }}
                                    className="w-1.5 bg-gradient-to-t from-orange-600 to-amber-500 rounded-full" 
                                  />
                                ))}
                              </div>
                            </div>

                            {/* Radio Controls */}
                            <div className="flex items-center justify-between gap-2" id="radio-action-buttons">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => changeStation('prev')}
                                  className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 rounded border border-neutral-850 text-xs font-mono cursor-pointer"
                                >
                                  ◀ CH
                                </button>
                                <button
                                  onClick={() => changeStation('next')}
                                  className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 rounded border border-neutral-850 text-xs font-mono cursor-pointer"
                                >
                                  CH ▶
                                </button>
                                <button
                                  onClick={changeTrack}
                                  disabled={!radioPlaying}
                                  className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-amber-500 rounded border border-neutral-850 text-xs font-mono cursor-pointer disabled:opacity-40"
                                >
                                  PROX ⏭️
                                </button>
                              </div>

                              <button
                                onClick={handleRadioToggle}
                                className={`px-4 py-1.5 rounded font-oswald text-xs tracking-widest font-extrabold uppercase transition-all duration-300 cursor-pointer ${
                                  radioPlaying
                                    ? 'bg-amber-600 text-neutral-950 font-black'
                                    : 'bg-neutral-900 border border-neutral-700 text-neutral-300 hover:text-white'
                                }`}
                              >
                                {radioPlaying ? '⏸️ PAUSAR' : '▶️ SINTONIZAR'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 2: AGENDA DE COMBOIO */}
                  {activeTab === 'comboios' && (
                    <motion.div
                      key="tab-comboios"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6 max-w-4xl"
                      id="view-comboios"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800 pb-5">
                        <div>
                          <h2 className="text-2xl font-oswald font-extrabold text-neutral-100 tracking-wider uppercase" id="title-comboio">
                            AGENDA DE COMBOIOS OFICIAIS
                          </h2>
                          <p className="text-xs text-neutral-400">
                            Regime rígido de asfalto sob liderança dos Road Captains da Sede Bauru. Confirme presença para dimensionar recursos.
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-mono bg-neutral-950 px-3 py-1.5 border border-neutral-800 rounded text-amber-500" id="badge-comboio">
                          <Check className="w-3.5 h-3.5" />
                          <span>COMBOIO ESCALONADO EM V-TWIN</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-6" id="list-comboio">
                        {COMBOIOS_RIDES.map((ride) => {
                          const currentAttendees = [
                            ...ride.initialAttendees,
                            ...(confirmedComboioRides[ride.id] || [])
                          ];
                          return (
                            <div key={ride.id} className="bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden shadow-xl" id={`comboio-card-${ride.id}`}>
                              {/* Header Card */}
                              <div className="p-5 md:p-6 border-b border-neutral-900 bg-neutral-900/30 flex flex-col md:flex-row justify-between gap-4">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 text-[9px] font-mono font-bold bg-amber-600 text-neutral-950 rounded uppercase">
                                      Dificuldade: {ride.difficulty}
                                    </span>
                                    <span className="text-neutral-500 text-xs font-mono">{ride.distance}</span>
                                  </div>
                                  <h3 className="text-lg font-oswald font-extrabold text-neutral-200 uppercase tracking-wide">
                                    {ride.title}
                                  </h3>
                                </div>
                                <div className="text-right flex md:flex-col items-baseline md:items-end justify-between md:justify-center gap-2">
                                  <div className="text-amber-500 font-oswald text-base font-bold tracking-wider">{ride.date}</div>
                                  <div className="text-xs text-neutral-400 font-mono">Saída pontual: {ride.time}hs</div>
                                </div>
                              </div>

                              {/* Body Card */}
                              <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                                <div className="md:col-span-7 space-y-4">
                                  <p className="text-xs text-neutral-400 leading-relaxed bg-neutral-900/40 p-3 rounded border border-neutral-900/60 font-sans">
                                    {ride.description}
                                  </p>

                                  <div className="space-y-2 text-xs font-mono text-neutral-300">
                                    <div className="flex items-start gap-2">
                                      <span className="text-amber-500 font-bold min-w-[120px]">PONTO DE ENCONTRO:</span>
                                      <span className="text-neutral-400">{ride.meetingPoint}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-amber-500 font-bold min-w-[120px]">CAPITÃO DA ROTA:</span>
                                      <span className="text-neutral-250">{ride.captain}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-amber-500 font-bold min-w-[120px]">ANJOS DE GUARDA:</span>
                                      <span className="text-neutral-400">{ride.helpers.join(', ')}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-neutral-800 pt-6 md:pt-0 md:pl-6 space-y-4">
                                  <div>
                                    <span className="text-xs font-mono font-bold text-amber-500 block uppercase mb-2">
                                      PASSEIROS INSCRITOS ({currentAttendees.length})
                                    </span>
                                    <div className="max-h-[140px] overflow-y-auto scrollbar-thin bg-black/30 p-2.5 rounded border border-neutral-900 space-y-1.5" id={`attendees-comboio-${ride.id}`}>
                                      {currentAttendees.map((at, idx) => (
                                        <div key={idx} className="text-xs font-mono flex items-center justify-between text-neutral-400 px-2 py-1 rounded bg-neutral-900/50">
                                          <span className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                            {at}
                                          </span>
                                          {idx >= ride.initialAttendees.length && (
                                            <span className="text-[9px] text-amber-500 border border-amber-500/20 px-1 rounded uppercase font-bold">CONFIRMADO</span>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Fast Sign Interactive */}
                                  <div className="bg-neutral-900 p-3 rounded-lg border border-neutral-800 space-y-2">
                                    <span className="text-[10px] font-mono text-neutral-400 block font-bold">REGISTRAR ENTRADA NO COMBOIO</span>
                                    <div className="flex gap-2">
                                      <input
                                        type="text"
                                        placeholder="Nome de guerra..."
                                        value={comboioName}
                                        onChange={(e) => setComboioName(e.target.value)}
                                        className="flex-1 text-xs px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 rounded text-neutral-200 focus:outline-none focus:border-amber-500 font-mono text-white"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Moto (Ex: FatBoy)..."
                                        value={comboioBike}
                                        onChange={(e) => setComboioBike(e.target.value)}
                                        className="w-[110px] text-xs px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 rounded text-neutral-200 focus:outline-none focus:border-amber-500 font-mono text-white"
                                      />
                                    </div>
                                    <button
                                      onClick={() => handleComboioRSVP(ride.id)}
                                      className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 active:scale-[0.98] transition-all text-neutral-950 font-oswald text-xs font-bold uppercase rounded cursor-pointer border-none"
                                    >
                                      Confirmar Presença no Comboio
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 3: AGENDA SOCIAL */}
                  {activeTab === 'agendaSocial' && (
                    <motion.div
                      key="tab-agendaSocial"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6 max-w-4xl"
                      id="view-agendaSocial"
                    >
                      <div className="border-b border-neutral-800 pb-5">
                        <h2 className="text-2xl font-oswald font-extrabold text-neutral-100 tracking-wider uppercase">
                          AGENDA SOCIAL & CHURRASCOS
                        </h2>
                        <p className="text-xs text-neutral-400">
                          Respeito e Irmandade fora do asfalto. Eventos sediados na sede de Bauru e atividades beneficentes.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="list-socials">
                        {EVENTS_SOCIAL.map((evt) => {
                          const rsvps = confirmedSocialEvents[evt.id] || [];
                          const totalPresence = evt.attendingCount + rsvps.length;
                          return (
                            <div key={evt.id} className="bg-neutral-950 border border-neutral-800 rounded-xl p-5 md:p-6 flex flex-col justify-between space-y-4 shadow-lg hover:border-neutral-700 transition-all duration-300" id={`social-event-${evt.id}`}>
                              <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-mono text-amber-500 px-2 py-0.5 border border-amber-500/20 bg-amber-500/5 rounded uppercase">
                                    {evt.date}
                                  </span>
                                  <span className="text-xs font-mono text-neutral-500">{evt.time}</span>
                                </div>
                                <h3 className="text-lg font-oswald font-extrabold text-neutral-200 uppercase leading-snug">
                                  {evt.title}
                                </h3>
                                <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                                  {evt.description}
                                </p>
                                <div className="text-xs font-mono text-neutral-300 space-y-1">
                                  <div>📍 LOCAL: <span className="text-neutral-300">{evt.location}</span></div>
                                  <div>👥 ESTIMATIVA: <span className="text-amber-500 font-bold">{totalPresence} Confirmados</span></div>
                                </div>
                              </div>

                              <div className="pt-4 border-t border-neutral-900 space-y-3">
                                {rsvps.length > 0 && (
                                  <div className="p-2 bg-neutral-900 border border-neutral-800/80 rounded" id={`social-rsvps-${evt.id}`}>
                                    <span className="text-[9px] font-mono text-neutral-500 uppercase block mb-1">Coletes adicionais confirmados:</span>
                                    <span className="text-xs font-mono text-amber-500 font-bold break-words">
                                      {rsvps.join(', ')}
                                    </span>
                                  </div>
                                )}

                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    placeholder="Confirmar seu Nome de Guerra..."
                                    value={socialRSVPName}
                                    onChange={(e) => setSocialRSVPName(e.target.value)}
                                    className="flex-1 text-xs px-3 py-2 bg-neutral-900 border border-neutral-800 rounded text-neutral-200 focus:outline-none focus:border-amber-500 font-mono text-white"
                                  />
                                  <button
                                    onClick={() => handleSocialRSVP(evt.id)}
                                    className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 transition-all text-neutral-950 font-oswald text-xs font-bold uppercase rounded cursor-pointer border-none"
                                  >
                                    Confirmar
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 4: TRI STORE */}
                  {activeTab === 'triStore' && (
                    <motion.div
                      key="tab-triStore"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6 max-w-5xl"
                      id="view-triStore"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-5">
                        <div>
                          <h2 className="text-2xl font-oswald font-extrabold text-neutral-100 tracking-wider uppercase">
                            TRI STORE - EQUIPAMENTOS OFICIAIS
                          </h2>
                          <p className="text-xs text-neutral-400">
                            Adquira as vestes estradeiras e acessórios autorizados do Trielos MC Bauru.
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-mono bg-neutral-950 px-3 py-1.5 border border-neutral-800 rounded text-neutral-300">
                          <ShoppingCart className="w-4 h-4 text-amber-500 animate-pulse" />
                          <span>CARRINHO: <strong className="text-amber-500 font-bold">{cart.reduce((total, item) => total + item.quantity, 0)}</strong> itens</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Catalog */}
                        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4" id="store-catalog">
                          {STORE_PRODUCTS.map((prod) => (
                            <div key={prod.id} className="bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden flex flex-col justify-between hover:border-neutral-700 transition-all duration-300" id={`prod-${prod.id}`}>
                              <div className="relative h-44 bg-neutral-900 overflow-hidden flex items-center justify-center">
                                <img
                                  src={prod.img}
                                  alt={prod.name}
                                  className="object-cover w-full h-full hover:scale-105 transition-transform duration-500"
                                  referrerPolicy="no-referrer"
                                />
                                <span className="absolute top-2.5 right-2.5 bg-black/80 px-2.5 py-1 text-xs font-mono font-black text-amber-500 rounded border border-neutral-800 shadow">
                                  R$ {prod.price.toFixed(2)}
                                </span>
                              </div>
                              <div className="p-4 space-y-2 flex-grow flex flex-col justify-between">
                                <div className="space-y-1">
                                  <h3 className="text-sm font-oswald font-bold uppercase tracking-wider text-neutral-200">{prod.name}</h3>
                                  <p className="text-[11px] text-neutral-405 leading-relaxed font-sans">{prod.desc}</p>
                                </div>
                                <div className="pt-2">
                                  <button
                                    onClick={() => handleAddToCart(prod)}
                                    className="w-full py-2 bg-amber-600 hover:bg-amber-700 transition-all text-neutral-950 font-oswald text-xs font-bold uppercase tracking-wider rounded cursor-pointer border-none"
                                  >
                                    Adicionar ao Colete
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Cart Drawer */}
                        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-5 md:p-6 h-fit space-y-4 shadow-xl" id="store-cart">
                          <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
                            <ShoppingCart className="w-5 h-5 text-amber-500" />
                            <h3 className="font-oswald font-extrabold text-base tracking-wider uppercase text-neutral-200">SACOLA DE COMPRAS</h3>
                          </div>

                          {cart.length === 0 ? (
                            <div className="py-12 text-center text-xs text-neutral-500 font-mono italic">
                              Seu carrinho está vazio. Adicione insígnias oficiais!
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="space-y-2.5 max-h-[250px] overflow-y-auto scrollbar-thin pr-1" id="cart-items">
                                {cart.map((item) => (
                                  <div key={item.id} className="flex items-center justify-between text-xs font-mono bg-neutral-900/60 p-2 border border-neutral-855 rounded">
                                    <div className="space-y-0.5">
                                      <span className="font-bold text-neutral-300 block leading-tight">{item.name}</span>
                                      <span className="text-[10px] text-neutral-500">R$ {item.price.toFixed(2)}</span>
                                    </div>
                                    <div className="flex items-center gap-2.5">
                                      <div className="flex items-center border border-neutral-800 bg-neutral-950 rounded overflow-hidden">
                                        <button
                                          onClick={() => handleUpdateCartQty(item.id, -1)}
                                          className="px-2 py-0.5 hover:bg-neutral-900 border-none bg-transparent cursor-pointer text-neutral-400"
                                        >
                                          -
                                        </button>
                                        <span className="px-1.5 text-[11px] text-amber-500 font-bold">{item.quantity}</span>
                                        <button
                                          onClick={() => handleUpdateCartQty(item.id, 1)}
                                          className="px-2 py-0.5 hover:bg-neutral-900 border-none bg-transparent cursor-pointer text-neutral-400"
                                        >
                                          +
                                        </button>
                                      </div>
                                      <button
                                        onClick={() => handleUpdateCartQty(item.id, -item.quantity)}
                                        className="text-[10px] text-red-500 hover:text-red-400 cursor-pointer border-none bg-transparent"
                                      >
                                        Remover
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="border-t border-neutral-800 pt-3 space-y-2 text-xs font-mono">
                                <div className="flex justify-between">
                                  <span className="text-neutral-505">Subtotal:</span>
                                  <span className="text-neutral-300">R$ {cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-neutral-505">Frete Bauru M.C.:</span>
                                  <span className="text-amber-500 uppercase font-bold">Grátis para Sede</span>
                                </div>
                                <div className="flex justify-between border-t border-dashed border-neutral-800 pt-2 text-sm">
                                  <span className="text-neutral-303 font-bold">TOTAL GERAL:</span>
                                  <span className="text-amber-500 font-extrabold">R$ {cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2)}</span>
                                </div>
                              </div>

                              <button
                                onClick={handleCheckout}
                                className="w-full py-2.5 bg-white hover:bg-neutral-200 transition-all text-neutral-950 font-oswald text-xs font-bold uppercase tracking-widest rounded cursor-pointer border-none"
                              >
                                ASSINAR PEDIDO / ENVIAR PIX
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 5: YOUTUBE */}
                  {activeTab === 'youtube' && (
                    <motion.div
                      key="tab-youtube"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6 max-w-4xl"
                      id="view-youtube"
                    >
                      <div className="border-b border-neutral-800 pb-5">
                        <h2 className="text-2xl font-oswald font-extrabold text-neutral-100 tracking-wider uppercase">
                          TRIELOS TV - CANAL OFICIAL NO YOUTUBE
                        </h2>
                        <p className="text-xs text-neutral-400">
                          Vídeos da estrada, viagens oficiais por Bauru, eventos anuais e resenhas de customização.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Player Area */}
                        <div className="md:col-span-2 space-y-4" id="video-player">
                          {(() => {
                            const activeVideo = YOUTUBE_VIDEOS.find(v => v.id === playingVideoId) || YOUTUBE_VIDEOS[0];
                            return (
                              <div className="bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden shadow-xl">
                                <div className="aspect-video w-full bg-black relative flex items-center justify-center">
                                  <div className="absolute inset-0 bg-neutral-950/40 flex items-center justify-center">
                                    <Video className="w-12 h-12 text-amber-500 animate-pulse" />
                                  </div>
                                  <iframe
                                    className="w-full h-full relative z-10 border-none"
                                    src={`https://www.youtube.com/embed/${activeVideo.youtubeCode}`}
                                    title={activeVideo.title}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                <div className="p-4 space-y-1.5">
                                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-500 uppercase">
                                    <span>{activeVideo.duration}</span>
                                    <span>•</span>
                                    <span>{activeVideo.category}</span>
                                  </div>
                                  <h3 className="text-base font-oswald font-bold text-neutral-100 uppercase tracking-wide">
                                    {activeVideo.title}
                                  </h3>
                                  <p className="text-xs text-neutral-400 leading-relaxed font-sans">{activeVideo.desc}</p>
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        {/* Video List */}
                        <div className="md:col-span-1 space-y-3" id="video-playlist">
                          <h4 className="text-xs font-mono font-bold text-neutral-500 uppercase tracking-widest block mb-1">PRODUÇÕES EXCLUSIVAS</h4>
                          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                            {YOUTUBE_VIDEOS.map((video) => (
                              <div
                                key={video.id}
                                onClick={() => setPlayingVideoId(video.id)}
                                className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                                  playingVideoId === video.id
                                    ? 'bg-amber-600/10 border-amber-500 text-amber-400'
                                    : 'bg-neutral-950 border-neutral-850 hover:border-neutral-700 text-neutral-303'
                                }`}
                              >
                                <span className="text-[10px] font-mono tracking-wider font-semibold block uppercase mb-1">{video.category}</span>
                                <h5 className="text-xs font-oswald font-bold uppercase tracking-wider">{video.title}</h5>
                                 <div className="flex items-center justify-between text-[10.5px] font-mono text-neutral-500 mt-1.5">
                                   <span>Duração: {video.duration}</span>
                                   <span>Play ▶</span>
                                 </div>
                               </div>
                             ))}
                           </div>
                         </div>
                       </div>
                     </motion.div>
                   )}

                  {/* TAB 6: OUVIDORIA */}
                  {activeTab === 'ouvidoria' && (
                    <motion.div
                      key="tab-ouvidoria"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6 max-w-4xl"
                      id="view-ouvidoria"
                    >
                      <div className="border-b border-neutral-800 pb-5">
                        <h2 className="text-2xl font-oswald font-extrabold text-neutral-100 tracking-wider uppercase">
                          OUVIDORIA - CONSELHO DE DISCIPLINA
                        </h2>
                        <p className="text-xs text-neutral-400">
                          Canal direto e seguro para denúncias, reclamações ríspidas, sugestões de rota ou elogios de estrada.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                        {/* New Ticket Formulation */}
                        <div className="md:col-span-5 bg-neutral-950 border border-neutral-800 rounded-xl p-5 md:p-6 h-fit" id="form-ouvidoria-box">
                          <form onSubmit={handleSubmitOuvidoria} className="space-y-4">
                            <h3 className="font-oswald font-bold text-sm tracking-wider uppercase text-amber-500">EXPOR RECLAMAÇÃO</h3>

                            <div className="space-y-3 font-mono text-xs">
                              <div className="space-y-1">
                                <label className="text-[10px] text-neutral-500 uppercase font-bold">Assunto / Título do Protocolo:</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="Ex: Falha técnica na fiação da sede..."
                                  value={ouvTitle}
                                  onChange={(e) => setOuvTitle(e.target.value)}
                                  className="w-full bg-neutral-900 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded p-2 outline-none font-mono text-white text-xs"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-neutral-500 uppercase font-bold">Seu Nome / Guerra (Opcional):</label>
                                <input
                                  type="text"
                                  placeholder="Anônimo para segurança..."
                                  value={ouvAuthor}
                                  onChange={(e) => setOuvAuthor(e.target.value)}
                                  className="w-full bg-neutral-900 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded p-2 outline-none font-mono text-white text-xs"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-neutral-500 uppercase font-bold">Classificação do Protocolo:</label>
                                <select
                                  value={ouvCategory}
                                  onChange={(e) => setOuvCategory(e.target.value)}
                                  className="w-full bg-neutral-900 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded p-2 outline-none cursor-pointer text-xs"
                                >
                                  <option value="Denúncia">⚠️ Denúncia de Conduta</option>
                                  <option value="Reclamação">👎 Reclamação Geral</option>
                                  <option value="Sugestão">💡 Sugestão de Rota</option>
                                  <option value="Elogio">🛡️ Elogio ao Colete</option>
                                </select>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-neutral-500 uppercase font-bold">Relato Detalhado:</label>
                                <textarea
                                  required
                                  rows={4}
                                  placeholder="Compartilhe com a ouvidoria respeitando as normas éticas do esquadrão..."
                                  value={ouvText}
                                  onChange={(e) => setOuvText(e.target.value)}
                                  className="w-full bg-neutral-900 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded p-2 outline-none resize-none text-xs text-white"
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              className="w-full py-2 bg-amber-600 hover:bg-amber-700 transition-all text-neutral-950 font-oswald text-xs font-bold uppercase tracking-wider rounded cursor-pointer border-none"
                            >
                              Registrar Protocolo
                            </button>
                          </form>
                        </div>

                        {/* Ticket Ledger */}
                        <div className="md:col-span-7 space-y-4" id="ledger-ouvidoria">
                          <h4 className="text-xs font-mono font-bold text-neutral-550 uppercase tracking-widest block">LIVRO DE PROTOCOLOS ATIVOS</h4>
                          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1" id="ledger-entries">
                            {ouvidoriaItems.length === 0 ? (
                              <div className="text-center py-16 text-xs text-neutral-505 font-mono italic bg-neutral-950/40 p-6 rounded-xl border border-neutral-900">
                                Nenhum protocolo de auditoria registrado no cache local do navegador.
                              </div>
                            ) : (
                              ouvidoriaItems.map((item) => (
                                <div key={item.id} className="bg-neutral-950 border border-neutral-800 rounded-lg p-4 space-y-2.5" id={`ticket-${item.id}`}>
                                  <div className="flex items-center justify-between text-[11px] font-mono">
                                    <span className="px-1.5 py-0.5 rounded bg-neutral-900 text-amber-500 font-bold border border-neutral-800 uppercase">
                                      {item.category}
                                    </span>
                                    <span className="text-neutral-500">{item.date}</span>
                                  </div>
                                  <div className="space-y-1">
                                    <h5 className="text-xs font-oswald font-extrabold uppercase text-neutral-300">{item.title}</h5>
                                    <p className="text-xs text-neutral-400 font-sans leading-relaxed">
                                      &quot;{item.text}&quot;
                                    </p>
                                  </div>
                                  <div className="flex items-center justify-between pt-2 border-t border-neutral-900 text-[10px] font-mono">
                                    <span className="text-neutral-500">AUTOR: <strong className="text-neutral-400 font-bold">{item.author}</strong></span>
                                    <span className="text-amber-500 animate-pulse font-bold">{item.status}</span>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 7: PODCAST */}
                  {activeTab === 'podcast' && (
                    <motion.div
                      key="tab-podcast"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6 max-w-4xl"
                      id="view-podcast"
                    >
                      <div className="border-b border-neutral-800 pb-5">
                        <h2 className="text-2xl font-oswald font-extrabold text-neutral-100 tracking-wider uppercase">
                          TRIELOS PODCAST - ESTRADA DE PAPO-RETORNO
                        </h2>
                        <p className="text-xs text-neutral-400">
                          Ouça os comandantes de estrada e convidados dividindo os saberes de customização de motores, resenhas de moto clubes e rotas extremas.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                        {/* Audio Mock Player Control */}
                        <div className="md:col-span-5 bg-neutral-950 border border-neutral-800 rounded-xl p-6 flex flex-col justify-between space-y-6 shadow-xl" id="pod-mock-player">
                          {(() => {
                            const currentEp = PODCAST_EPISODES[selectedPodIdx];
                            return (
                              <div className="space-y-5 flex-grow flex flex-col justify-between">
                                <div className="space-y-4">
                                  {/* Art Cover */}
                                  <div className="relative aspect-square w-full bg-neutral-950 overflow-hidden rounded-xl border border-neutral-800 flex items-center justify-center bg-gradient-to-br from-amber-950/20 via-neutral-900 to-amber-950/10">
                                    <Headphones className="w-16 h-16 text-amber-500 animate-pulse relative z-10" />
                                    <span className="absolute bottom-3 right-3 bg-black/80 text-[10px] text-neutral-450 border border-neutral-800 px-2 py-0.5 rounded font-mono">
                                      {currentEp.duration}
                                    </span>
                                  </div>

                                  {/* Metadata */}
                                  <div className="space-y-1 text-center">
                                    <span className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-widest">Convidado: {currentEp.guest}</span>
                                    <h3 className="text-base font-oswald font-bold uppercase tracking-wide text-neutral-200">{currentEp.title}</h3>
                                    <p className="text-xs text-neutral-400 font-sans leading-relaxed max-w-xs mx-auto">Apresentado por: {currentEp.hosts}</p>
                                  </div>
                                </div>

                                {/* Controller Progress and Knobs */}
                                <div className="space-y-3 pt-3">
                                  <div className="space-y-1.5 font-mono text-[10.5px] text-neutral-500">
                                    {/* Simulated Bar */}
                                    <div className="w-full h-1 bg-neutral-900 rounded overflow-hidden relative">
                                      <div className="absolute left-0 top-0 h-full w-[43%] bg-amber-500 animate-pulse" />
                                    </div>
                                    <div className="flex justify-between">
                                      <span>09:12</span>
                                      <span>{currentEp.duration}</span>
                                    </div>
                                  </div>

                                  {/* Knobs */}
                                  <div className="flex items-center justify-center gap-6">
                                    <button className="text-xs text-neutral-550 font-mono hover:text-amber-500 cursor-pointer border-none bg-transparent">⏪ REW</button>
                                    <button className="w-11 h-11 bg-amber-600 text-neutral-950 rounded-full flex items-center justify-center font-bold text-sm tracking-widest active:scale-95 transition-all cursor-pointer hover:bg-amber-500 border-none">
                                      ▶
                                    </button>
                                    <button className="text-xs text-neutral-550 font-mono hover:text-amber-550 cursor-pointer border-none bg-transparent">FFW ⏩</button>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        {/* Episodes Playlist selector */}
                        <div className="md:col-span-7 space-y-3" id="ledger-podcasts">
                          <h4 className="text-xs font-mono font-bold text-neutral-500 uppercase tracking-widest block mb-1">ÚLTIMOS EPISÓDIOS DISPONÍVEIS</h4>
                          <span className="text-[10px] text-neutral-400 font-mono italic block mb-3">Clique em um episódio da lista para sintonizar a central de rádio do clube</span>
                          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                            {PODCAST_EPISODES.map((ep, idx) => (
                              <div
                                key={ep.id}
                                onClick={() => setSelectedPodIdx(idx)}
                                className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                                  selectedPodIdx === idx
                                    ? 'bg-amber-600/10 border-amber-500 text-amber-400'
                                    : 'bg-neutral-950 border-neutral-850 hover:border-neutral-700 text-neutral-300'
                                }`}
                              >
                                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider mb-1 text-neutral-500">
                                  <span>DURAÇÃO</span>
                                  <span>{ep.duration}</span>
                                </div>
                                <h5 className="text-sm font-oswald font-extrabold uppercase tracking-wide mb-1 text-neutral-100">{ep.title}</h5>
                                <p className="text-xs text-neutral-400 leading-relaxed font-sans">Apresentadores: {ep.hosts} | Convidado: {ep.guest}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 8: DIRETORIA (ÁREA RESTRITA) */}
                  {activeTab === 'diretoria' && (
                    <motion.div
                      key="tab-diretoria"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6 max-w-4xl"
                      id="view-diretoria"
                    >
                      {/* Section Header */}
                      <div className="border-b border-neutral-800 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <h2 className="text-2xl font-oswald font-extrabold text-neutral-100 tracking-wider uppercase flex items-center gap-2">
                            <Shield className="w-6 h-6 text-amber-500 stroke-[2]" />
                            SECRETARIA DA DIRETORIA • RESTRITO
                          </h2>
                          <p className="text-xs text-neutral-400 font-sans">
                            Ambiente de chancela e moderação homologado para oficiais de estrada do Trielos MC.
                          </p>
                        </div>
                        {isLoggedIn && (
                          <button
                            onClick={() => {
                              setIsLoggedIn(false);
                              if (typeof window !== 'undefined') {
                                localStorage.removeItem('trielos_logged_in');
                              }
                            }}
                            className="px-4 py-2 bg-red-950/60 hover:bg-red-900 border border-red-800 text-red-100 text-xs font-mono font-bold rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            id="dir-logout-btn"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            FECHAR COLETE / SAIR
                          </button>
                        )}
                      </div>

                      {!isLoggedIn ? (
                        /* GUEST STATE: INTERACTIVELY RENDERING THE LOGIN FORM */
                        <div className="max-w-md mx-auto bg-neutral-950 border border-neutral-850 p-6 sm:p-8 rounded-xl shadow-2xl space-y-6 font-mono" id="dir-login-card">
                          <div className="flex flex-col items-center text-center gap-2" id="dir-login-header">
                            <div className="w-14 h-14 rounded-full border border-amber-500/30 overflow-hidden flex items-center justify-center p-1 bg-black/40 shadow-inner">
                              <Lock className="w-6 h-6 text-amber-500 animate-pulse" />
                            </div>
                            <h3 className="text-base font-oswald tracking-widest text-amber-500 font-bold uppercase mt-2">
                              CHANCELA DA IRMANDADE
                            </h3>
                            <span className="h-px w-20 bg-amber-600/25 my-1" />
                            <p className="text-[10px] text-neutral-450 uppercase tracking-widest leading-relaxed">
                              Entre com o colete homologado para ter acesso aos comandos da Sede
                            </p>
                          </div>

                          {loginError && (
                            <motion.div 
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="bg-red-950/40 border border-red-800/60 p-3 rounded text-xs text-red-450 flex items-start gap-2"
                              id="dir-login-error"
                            >
                              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                              <span className="text-[11px] font-sans">{loginError}</span>
                            </motion.div>
                          )}

                          <form 
                            onSubmit={(e) => {
                              e.preventDefault();
                              const userLower = loginUsername.trim().toLowerCase();
                              const pass = loginPassword.trim();
                              
                              if (!userLower || !pass) {
                                setLoginError("Preencha todos os campos do seu colete.");
                                return;
                              }
                              
                              // Valid credentials: condor/mc, trielos/mc, admin/mc
                              if (
                                ((userLower === 'condor' && pass === 'mc') || 
                                 (userLower === 'trielos' && pass === 'mc') || 
                                 (userLower === 'admin' && pass === 'mc') || 
                                 (userLower === 'condor' && pass === 'trielos-vtwin') ||
                                 (userLower === 'trielos' && pass === 'trielos2026'))
                              ) {
                                setLoginError("");
                                setIsLoggedIn(true);
                                if (typeof window !== 'undefined') {
                                  localStorage.setItem('trielos_logged_in', 'true');
                                }
                              } else {
                                setLoginError("Código ou Senha incorretos. A estrada rejeitou sua chave.");
                              }
                            }}
                            className="flex flex-col gap-4"
                            id="dir-login-form"
                          >
                            <div className="flex flex-col gap-1.55">
                              <label className="text-[10px] text-neutral-400 uppercase tracking-wider flex items-center gap-1.5 font-bold">
                                <User className="w-3 h-3 text-amber-500" />
                                Código do Colete / Membro:
                              </label>
                              <input
                                type="text"
                                value={loginUsername}
                                onChange={(e) => setLoginUsername(e.target.value)}
                                placeholder="condor"
                                className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500/80 rounded px-3.5 py-2 text-xs text-white placeholder-neutral-600 outline-none transition-colors border-solid"
                              />
                            </div>

                            <div className="flex flex-col gap-1.55">
                              <label className="text-[10px] text-neutral-400 uppercase tracking-wider flex items-center gap-1.5 font-bold">
                                <Lock className="w-3 h-3 text-amber-500" />
                                Senha Secreta (Passphrase):
                              </label>
                              <div className="relative">
                                <input
                                  type={showPassword ? "text" : "password"}
                                  value={loginPassword}
                                  onChange={(e) => setLoginPassword(e.target.value)}
                                  placeholder="mc"
                                  className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500/80 rounded pl-3.5 pr-10 py-2 text-xs text-white placeholder-neutral-600 outline-none transition-colors border-solid"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 p-1 cursor-pointer"
                                >
                                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>

                            <button
                              type="submit"
                              className="mt-2 w-full bg-amber-600 hover:bg-amber-500 text-neutral-950 font-oswald tracking-widest uppercase py-2.5 px-4 rounded font-bold cursor-pointer transition-colors flex items-center justify-center gap-2 active:scale-[0.98]"
                            >
                              <Unlock className="w-4 h-4 shrink-0" />
                              VERIFICAR COLETE
                            </button>
                          </form>

                          {/* Guide hint */}
                          <div className="bg-amber-500/5 border border-amber-600/20 p-3.5 rounded-lg text-[10.5px] leading-relaxed text-amber-500/90 font-sans">
                            <span className="font-bold block mb-1 text-xs text-amber-500">
                              ℹ Chaves Recomendadas da Diretoria:
                            </span>
                            <span className="text-neutral-400">Autentique instantaneamente usando:</span>
                            <div className="mt-1.5 font-mono text-xs text-amber-400 font-bold bg-neutral-950 px-2 py-0.5 rounded border border-neutral-900 inline-block">
                              Membro: <strong className="text-white">condor</strong> &nbsp;|&nbsp; Senha: <strong className="text-white">mc</strong>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* LOGGED-IN STATE: ADMINISTRATIVE ACTIONS */
                        <div className="space-y-6" id="dir-admin-panel">
                          
                          {/* Top Status Greetings Banner */}
                          <div className="p-5 rounded-xl bg-gradient-to-r from-neutral-950 via-neutral-900 to-amber-950/20 border border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-3 text-center sm:text-left">
                              <div className="w-12 h-12 rounded-full border border-green-500/30 bg-green-500/10 flex items-center justify-center text-green-400 shrink-0 animate-pulse">
                                <Award className="w-6 h-6 animate-pulse" />
                              </div>
                              <div>
                                <h3 className="font-oswald font-extrabold tracking-wide text-neutral-100 text-sm sm:text-base uppercase">
                                  COLETE AUTENTICADO: <span className="text-amber-500">Membro Condor</span>
                                </h3>
                                <p className="text-xs text-neutral-400 font-mono">
                                  CARGO: <strong className="text-green-400 font-bold">MUTANTE DIRETOR</strong> &nbsp;|&nbsp; CHAVE HOMOLOGADA: ASALTO INTEGRAL
                                </p>
                              </div>
                            </div>
                            <span className="px-3 py-1 bg-green-500/10 border border-green-500/20 text-green-400 font-bold font-mono text-[10px] rounded-full uppercase">
                              ● Conexão Segura
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                            {/* COLUMN 1: POST NOTICE & TRIPULATION (8 lines grid spacing) */}
                            <div className="md:col-span-6 space-y-6">
                              {/* Form: Post announcements */}
                              <div className="p-5 rounded-xl bg-neutral-950 border border-neutral-850 space-y-4 shadow-xl" id="dir-post-box">
                                <h3 className="text-sm font-oswald text-amber-500 uppercase tracking-widest font-black flex items-center gap-1.5">
                                  <Shield className="w-4 h-4" /> POSTAR COMUNICADO NA LOUSA
                                </h3>
                                <p className="text-[11px] text-neutral-400 font-sans leading-relaxed">
                                  Isto insere um comunicado em tempo real no mural oficial visível na tela inicial do portal para todos os prósperos.
                                </p>

                                <form 
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    if (!newNoticeTitle.trim() || !newNoticeContent.trim()) {
                                      alert("Preencha título e conteúdo.");
                                      return;
                                    }
                                    const nextItem = {
                                      id: 'ann-' + Date.now(),
                                      title: newNoticeTitle.toUpperCase(),
                                      category: newNoticeCategory,
                                      content: newNoticeContent,
                                      date: 'Hoje às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                                    };
                                    const updated = [nextItem, ...announcements];
                                    setAnnouncements(updated);
                                    localStorage.setItem('trielos_announcements', JSON.stringify(updated));
                                    
                                    // Reset fields
                                    setNewNoticeTitle('');
                                    setNewNoticeContent('');
                                  }}
                                  className="space-y-3.5"
                                >
                                  <div className="flex flex-col gap-1">
                                    <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase">Título do Comunicado:</label>
                                    <input
                                      type="text"
                                      value={newNoticeTitle}
                                      onChange={(e) => setNewNoticeTitle(e.target.value)}
                                      placeholder="EX: EXPEDIÇÃO DE SÃO PAULO 2026"
                                      className="bg-neutral-950 border border-neutral-800 rounded px-3 py-1.5 text-xs text-white placeholder-neutral-700 outline-none focus:border-amber-500/80"
                                    />
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="flex flex-col gap-1">
                                      <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase">Categoria:</label>
                                      <select
                                        value={newNoticeCategory}
                                        onChange={(e) => setNewNoticeCategory(e.target.value)}
                                        className="bg-neutral-950 border border-neutral-800 rounded px-2.5 py-1.5 text-xs text-neutral-300 outline-none cursor-pointer focus:border-amber-500"
                                      >
                                        <option value="Convocação">Convocação</option>
                                        <option value="Manutenção">Manutenção</option>
                                        <option value="Viagem">Viagem</option>
                                        <option value="Informativo">Informativo</option>
                                      </select>
                                    </div>

                                    <div className="flex flex-col justify-end">
                                      <button
                                        type="submit"
                                        className="bg-amber-600 hover:bg-amber-500 text-neutral-950 font-oswald text-xs uppercase font-extrabold tracking-widest py-2 rounded cursor-pointer transition-colors"
                                      >
                                        TRANSMITIR MURAL
                                      </button>
                                    </div>
                                  </div>

                                  <div className="flex flex-col gap-1">
                                    <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase">Mensagem Oficial:</label>
                                    <textarea
                                      value={newNoticeContent}
                                      onChange={(e) => setNewNoticeContent(e.target.value)}
                                      rows={4}
                                      placeholder="Escreva a determinação de estrada aqui de forma clara..."
                                      className="bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-xs text-white placeholder-neutral-700 outline-none focus:border-amber-500/80 font-sans leading-relaxed"
                                    />
                                  </div>
                                </form>
                              </div>

                              {/* Active announcements log (Deletes) */}
                              <div className="p-5 rounded-xl bg-neutral-950 border border-neutral-850 space-y-3 shadow-xl" id="dir-notices-management">
                                <h3 className="text-xs font-mono font-bold text-neutral-500 uppercase tracking-widest">
                                  GERENCIAR ANÚNCIOS ATIVOS ({announcements.length})
                                </h3>

                                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                                  {announcements.map((ann) => (
                                    <div 
                                      key={ann.id} 
                                      className="p-3 bg-neutral-950 border border-neutral-900 rounded-lg flex items-center justify-between gap-3 text-xs"
                                    >
                                      <div className="truncate pr-2">
                                        <div className="flex items-center gap-1.5 mb-0.5">
                                          <span className="text-[8px] font-mono font-bold px-1.5 py-0.1 bg-neutral-900 text-amber-500 border border-neutral-800 rounded uppercase">
                                            {ann.category}
                                          </span>
                                          <span className="text-[9px] text-neutral-500 font-mono">{ann.date}</span>
                                        </div>
                                        <span className="font-oswald font-bold uppercase tracking-wide text-neutral-300 block truncate">{ann.title}</span>
                                      </div>
                                      <button
                                        onClick={() => {
                                          const filtered = announcements.filter(item => item.id !== ann.id);
                                          setAnnouncements(filtered);
                                          localStorage.setItem('trielos_announcements', JSON.stringify(filtered));
                                        }}
                                        className="p-1.5 text-neutral-500 hover:text-red-500 transition-colors uppercase font-mono text-[9px] bg-red-950/20 hover:bg-red-950/50 rounded border border-red-900/10 hover:border-red-800/20 cursor-pointer shrink-0"
                                      >
                                        Apagar
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* COLUMN 2: OUVIDORIA MODERATION (6 lines spacing) */}
                            <div className="md:col-span-6 space-y-6">
                              <div className="p-5 rounded-xl bg-neutral-950 border border-neutral-850 space-y-4 shadow-xl" id="dir-ouvidoria-box">
                                <h3 className="text-sm font-oswald text-amber-550 uppercase tracking-widest font-black flex items-center gap-1.5">
                                  <MessageSquare className="w-4 h-4 text-amber-500" /> CASOS DE OUVIDORIA ({ouvidoriaItems.length})
                                </h3>
                                <p className="text-[11px] text-neutral-400 font-sans leading-relaxed">
                                  Aba fechada de acolhimento. Moderador pode alterar o andamento ou responder e remover contestações públicas.
                                </p>

                                <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                                  {ouvidoriaItems.length === 0 ? (
                                    <div className="p-6 bg-neutral-950 border border-neutral-900 rounded-xl text-center text-xs font-mono text-neutral-500 uppercase">
                                      Nenhum caso na ouvidoria pendente de análise da diretoria.
                                    </div>
                                  ) : (
                                    ouvidoriaItems.map((item) => (
                                      <div 
                                        key={item.id} 
                                        className="p-4 rounded-lg bg-neutral-950 border border-neutral-900/80 space-y-3 flex flex-col justify-between"
                                      >
                                        <div className="space-y-1.5">
                                          <div className="flex items-center justify-between text-[10px] font-mono">
                                            <span className="text-amber-500 uppercase font-black">{item.category}</span>
                                            <span className="text-neutral-500">{item.date}</span>
                                          </div>
                                          <h4 className="text-xs font-bold uppercase text-neutral-200">{item.title}</h4>
                                          <p className="text-xs text-neutral-400 font-sans leading-relaxed bg-black/20 p-2.5 rounded border border-neutral-900 italic font-medium">
                                            &quot;{item.text}&quot;
                                          </p>
                                          <div className="text-[10px] font-mono text-neutral-500">
                                            AUTOR: <strong className="text-neutral-350">{item.author}</strong> &nbsp;|&nbsp; STATUS: <span className="text-amber-500 font-bold">{item.status}</span>
                                          </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-neutral-900">
                                          <button
                                            onClick={() => {
                                              const updated = ouvidoriaItems.map(o => o.id === item.id ? { ...o, status: 'Respondida por Condor ✓' } : o);
                                              setOuvidoriaItems(updated);
                                              localStorage.setItem('trielos_ouvidoria', JSON.stringify(updated));
                                            }}
                                            className="px-2.5 py-1 text-[10px] font-mono border border-neutral-800 text-neutral-400 hover:text-white rounded hover:bg-neutral-950 cursor-pointer"
                                          >
                                            Chancelar Resolvida
                                          </button>
                                          <button
                                            onClick={() => {
                                              const updated = ouvidoriaItems.map(o => o.id === item.id ? { ...o, status: 'Em Análise pela Diretoria ⚙' } : o);
                                              setOuvidoriaItems(updated);
                                              localStorage.setItem('trielos_ouvidoria', JSON.stringify(updated));
                                            }}
                                            className="px-2.5 py-1 text-[10px] font-mono border border-neutral-800 text-neutral-400 hover:text-white rounded hover:bg-neutral-950 cursor-pointer"
                                          >
                                            Analisando
                                          </button>
                                          <button
                                            onClick={() => {
                                              const filtered = ouvidoriaItems.filter(o => o.id !== item.id);
                                              setOuvidoriaItems(filtered);
                                              localStorage.setItem('trielos_ouvidoria', JSON.stringify(filtered));
                                            }}
                                            className="px-2.5 py-1 text-[10px] font-mono bg-red-950/20 hover:bg-red-950/55 text-red-105 border border-red-900/10 hover:border-red-800/30 rounded cursor-pointer ml-auto"
                                          >
                                            X Remover
                                          </button>
                                        </div>
                                      </div>
                                    ))
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
