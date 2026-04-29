'use client'

import { useState } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Search, Send, MoreVertical, Phone, Video, Info, Paperclip, Smile, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Link from 'next/link';

const conversations = [
  {
    id: 1,
    name: 'Nimal Jayasinghe',
    lastMessage: 'Is the villa still available for next weekend?',
    time: '10:42 AM',
    unread: 2,
    avatar: 'NJ',
    color: 'bg-blue-500',
    listing: 'Luxury Villa - Galle',
    online: true,
    messages: [
      { id: 1, from: 'them', text: 'Hi! I saw your listing for the Galle villa.', time: '10:30 AM' },
      { id: 2, from: 'them', text: 'Is the villa still available for next weekend?', time: '10:42 AM' },
    ],
  },
  {
    id: 2,
    name: 'Dilani Perera',
    lastMessage: 'Thank you! I\'ll confirm by tomorrow.',
    time: 'Yesterday',
    unread: 0,
    avatar: 'DP',
    color: 'bg-purple-500',
    listing: 'Bridal Hair & Makeup',
    online: false,
    messages: [
      { id: 1, from: 'me', text: 'Hi Dilani, I wanted to book your bridal makeup service.', time: 'Yesterday 2:00 PM' },
      { id: 2, from: 'them', text: 'Sure! When is your wedding date?', time: 'Yesterday 2:15 PM' },
      { id: 3, from: 'me', text: 'April 12th. Can you accommodate?', time: 'Yesterday 2:20 PM' },
      { id: 4, from: 'them', text: 'Thank you! I\'ll confirm by tomorrow.', time: 'Yesterday 3:00 PM' },
    ],
  },
  {
    id: 3,
    name: 'Ruwan Bandara',
    lastMessage: 'The SUV is available for 3 days at Rs 54,000.',
    time: 'Mon',
    unread: 1,
    avatar: 'RB',
    color: 'bg-orange-500',
    listing: 'Premium SUV - Colombo',
    online: true,
    messages: [
      { id: 1, from: 'me', text: 'Good morning! I need an SUV for 3 days.', time: 'Mon 9:00 AM' },
      { id: 2, from: 'them', text: 'The SUV is available for 3 days at Rs 54,000.', time: 'Mon 9:45 AM' },
    ],
  },
  {
    id: 4,
    name: 'Sathya Krishnan',
    lastMessage: 'A/L Physics classes start every Monday at 4 PM.',
    time: 'Sun',
    unread: 0,
    avatar: 'SK',
    color: 'bg-teal-500',
    listing: 'Physics A/L Tuition',
    online: false,
    messages: [
      { id: 1, from: 'me', text: 'Hello Sir, my son is looking for A/L Physics tuition.', time: 'Sun 11:00 AM' },
      { id: 2, from: 'them', text: 'A/L Physics classes start every Monday at 4 PM.', time: 'Sun 11:30 AM' },
    ],
  },
];

export default function Messages() {
  const { isLoggedIn } = useAuth();
  const [selectedConv, setSelectedConv] = useState<number | null>(1);
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState(conversations);
  const [showMobileList, setShowMobileList] = useState(true);

  const activeConv = messages.find((c) => c.id === selectedConv);

  const sendMessage = () => {
    if (!newMessage.trim() || !selectedConv) return;
    const now = new Date();
    const timeStr = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')} ${now.getHours() < 12 ? 'AM' : 'PM'}`;
    setMessages((prev) =>
      prev.map((conv) =>
        conv.id === selectedConv
          ? {
              ...conv,
              lastMessage: newMessage,
              time: 'Now',
              messages: [
                ...conv.messages,
                { id: conv.messages.length + 1, from: 'me', text: newMessage, time: timeStr },
              ],
            }
          : conv
      )
    );
    setNewMessage('');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-5">
            <Send className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Sign in to view messages</h2>
          <p className="text-muted-foreground mb-6">Connect and communicate with hosts and other users.</p>
          <Link to="/login" className="px-6 py-3 bg-primary text-white rounded-xl hover:bg-accent transition-colors">
            Sign In
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-0">
        <div className="flex w-full bg-white border border-border rounded-2xl overflow-hidden shadow-sm" style={{ height: 'calc(100vh - 160px)' }}>
          
          {/* Conversation List */}
          <div className={`w-full md:w-80 flex-shrink-0 border-r border-border flex flex-col ${!showMobileList && selectedConv ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-4 border-b border-border">
              <h2 className="text-lg font-bold text-foreground mb-3">Messages</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  className="w-full pl-9 pr-4 py-2 bg-muted border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="overflow-y-auto flex-1">
              {messages.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => {
                    setSelectedConv(conv.id);
                    setShowMobileList(false);
                    setMessages((prev) =>
                      prev.map((c) => (c.id === conv.id ? { ...c, unread: 0 } : c))
                    );
                  }}
                  className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-muted/50 transition-colors text-left border-b border-border/50 ${
                    selectedConv === conv.id ? 'bg-primary/5 border-l-2 border-l-primary' : ''
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <div className={`w-11 h-11 rounded-full ${conv.color} flex items-center justify-center text-white text-sm`}>
                      {conv.avatar}
                    </div>
                    {conv.online && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-semibold text-sm text-foreground truncate">{conv.name}</span>
                      <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">{conv.time}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{conv.lastMessage}</p>
                    <p className="text-xs text-primary/70 truncate mt-0.5">{conv.listing}</p>
                  </div>
                  {conv.unread > 0 && (
                    <span className="flex-shrink-0 w-5 h-5 bg-primary rounded-full flex items-center justify-center text-white text-xs">
                      {conv.unread}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Window */}
          {activeConv ? (
            <div className={`flex-1 flex flex-col ${showMobileList ? 'hidden md:flex' : 'flex'}`}>
              {/* Chat Header */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
                <button
                  onClick={() => setShowMobileList(true)}
                  className="md:hidden p-1.5 hover:bg-muted rounded-lg"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="relative">
                  <div className={`w-10 h-10 rounded-full ${activeConv.color} flex items-center justify-center text-white text-sm`}>
                    {activeConv.avatar}
                  </div>
                  {activeConv.online && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{activeConv.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Re: {activeConv.listing} · {activeConv.online ? 'Online' : 'Offline'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                  </button>
                  <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                    <Video className="h-4 w-4 text-muted-foreground" />
                  </button>
                  <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                    <Info className="h-4 w-4 text-muted-foreground" />
                  </button>
                  <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                    <MoreVertical className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {activeConv.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.from === 'them' && (
                      <div className={`w-8 h-8 rounded-full ${activeConv.color} flex items-center justify-center text-white text-xs mr-2 flex-shrink-0 mt-1`}>
                        {activeConv.avatar}
                      </div>
                    )}
                    <div className={`max-w-xs lg:max-w-md`}>
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-sm ${
                          msg.from === 'me'
                            ? 'bg-primary text-white rounded-tr-sm'
                            : 'bg-muted text-foreground rounded-tl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <p className={`text-xs text-muted-foreground mt-1 ${msg.from === 'me' ? 'text-right' : 'text-left'}`}>
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input */}
              <div className="border-t border-border p-4">
                <div className="flex items-center gap-3 bg-muted rounded-xl px-4 py-2">
                  <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <Paperclip className="h-5 w-5" />
                  </button>
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                    className="flex-1 bg-transparent focus:outline-none text-sm"
                  />
                  <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <Smile className="h-5 w-5" />
                  </button>
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim()}
                    className="p-2 bg-primary text-white rounded-lg hover:bg-accent transition-colors disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Send className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
