import React, { useState, useRef, useEffect } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
  initialCopilotMessages,
  cannedCopilotResponses
} from '../data/mockData';
import { useWarehouse } from '../context/WarehouseContext';
import { CopilotMessage } from '../types';
import {
  Bot,
  Send,
  Sparkles,
  RefreshCw,
  Cpu,
  User,
  Zap,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  Building2,
  Boxes,
  Plus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/ui/Toast';

export const Copilot: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { orders, skus, pickers, exceptions, openCreateOrderModal } = useWarehouse();
  const [messages, setMessages] = useState<CopilotMessage[]>(initialCopilotMessages);
  const [inputQuery, setInputQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    'Which orders are at risk today?',
    'Show me the latest orders',
    'How do I add or stage a new order?',
    'What should I reorder?',
    'Which order should we prioritize?',
    'Where is the biggest bottleneck?',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputQuery;
    if (!text.trim()) return;

    const userMsg: CopilotMessage = {
      id: Math.random().toString(36).substring(2, 9),
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content: text.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsTyping(true);

    setTimeout(() => {
      const lower = text.trim().toLowerCase();
      let botResponse: CopilotMessage;

      if (lower.includes('add order') || lower.includes('create order') || lower.includes('stage order') || lower.includes('order add')) {
        botResponse = {
          id: Math.random().toString(36).substring(2, 9),
          sender: 'assistant',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          content: `### 📦 Order Intake & Staging Engine\n\nYou can stage and create new fulfillment orders directly in WareMind AI. Each new order automatically:\n1. **Verifies live SKU inventory** across warehouse bins.\n2. **Allocates available stock** & reserves units.\n3. **Calculates SLA priority weights** & routes to the optimal warehouse zone.\n4. **Flags exceptions** if stock is insufficient.\n\nClick the button below to launch the order staging window:`,
          suggestedActions: [
            { label: '🚀 Open Create Order Window', action: 'open_create_order' },
            { label: 'View All Orders', action: 'navigate_orders' }
          ],
          confidenceScore: 99
        };
      } else if (lower.includes('latest order') || lower.includes('show orders') || lower.includes('recent order')) {
        const topOrders = orders.slice(0, 5);
        botResponse = {
          id: Math.random().toString(36).substring(2, 9),
          sender: 'assistant',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          content: `### 📋 Latest Live Orders (${orders.length} Total Tracked)\n\nHere are the most recent fulfillment orders in the active queue:`,
          tableData: {
            headers: ['Order #', 'Customer', 'Priority', 'Status', 'SLA Clock', 'Value'],
            rows: topOrders.map(o => [o.orderNumber, o.customer, o.priority, o.status, `${o.slaMinutesRemaining}m`, `$${o.totalValue.toLocaleString()}`])
          },
          suggestedActions: [
            { label: '+ Stage New Order', action: 'open_create_order' },
            { label: 'View Orders Dashboard', action: 'navigate_orders' }
          ],
          confidenceScore: 96
        };
      } else if (cannedCopilotResponses[text.trim()]) {
        botResponse = {
          ...cannedCopilotResponses[text.trim()],
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
      } else {
        botResponse = {
          id: Math.random().toString(36).substring(2, 9),
          sender: 'assistant',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          content: `### 🤖 Live Warehouse State Evaluation\n\nI have parsed your query regarding **"${text.trim()}"** across all **${orders.length} active orders**, **${skus.length} catalog SKUs**, and **${pickers.filter(p => p.status === 'Active').length} active pickers** on the floor.\n\n- **Live Orders**: ${orders.length} orders currently active\n- **Pending Picking**: ${orders.filter(o => o.status === 'Pending' || o.status === 'Picking').length} orders\n- **Orders at SLA Risk**: ${orders.filter(o => o.slaStatus === 'At Risk').length} orders\n- **Critical Exceptions**: ${exceptions.filter(e => e.status !== 'Resolved').length} active anomalies\n\nWhat action would you like to execute?`,
          suggestedActions: [
            { label: '+ Stage New Order', action: 'open_create_order' },
            { label: 'View Smart Allocation', action: 'navigate_allocation' },
            { label: 'Optimize Picking Paths', action: 'navigate_picking' }
          ],
          confidenceScore: 94
        };
      }

      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 700);
  };

  const handleActionClick = (action: string) => {
    if (action === 'open_create_order') {
      openCreateOrderModal();
    } else if (action === 'navigate_orders') {
      navigate('/orders');
    } else if (action === 'navigate_allocation') {
      navigate('/allocation');
    } else if (action === 'navigate_picking' || action === 'reassign_picker' || action === 'view_zone_c') {
      navigate('/picking');
    } else if (action === 'navigate_inventory' || action === 'create_bulk_po') {
      navigate('/inventory');
    } else {
      toast.success('Action Triggered', `Executed copilot workflow: ${action}`);
    }
  };

  return (
    <div className="space-y-5 pb-8 h-[calc(100vh-6.5rem)] flex flex-col">
      {/* Header */}
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-glow-sm">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <span>WareMind Copilot</span>
            </div>
          </div>
        }
        subtitle="Ask your warehouse anything. AI-driven reasoning over live inventory and orders."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Decision Intelligence Model Online
          </span>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw className="w-4 h-4" />}
            onClick={() => {
              setMessages(initialCopilotMessages);
              toast.info('Chat Session Reset', 'Cleared conversational context buffer.');
            }}
          >
            Clear Context
          </Button>
        }
        className="mb-0 pb-3"
      />

      {/* Main Chat Canvas Container */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Left 3 Cols: Message Thread & Input Box */}
        <Card className="lg:col-span-3 flex flex-col p-0 overflow-hidden border-slate-800 bg-[#0c121e]">
          {/* Messages Scroll Area */}
          <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4">
            {messages.map((msg) => {
              const isAssistant = msg.sender === 'assistant';

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 text-xs leading-relaxed ${
                    isAssistant ? 'items-start' : 'items-start flex-row-reverse'
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`h-8 w-8 rounded-xl flex items-center justify-center font-bold flex-shrink-0 text-xs shadow-sm ${
                      isAssistant
                        ? 'bg-gradient-to-tr from-blue-600 to-cyan-600 text-white shadow-glow-sm'
                        : 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    {isAssistant ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  {/* Content Bubble */}
                  <div
                    className={`p-4 rounded-2xl max-w-2xl border ${
                      isAssistant
                        ? 'bg-slate-900/95 border-slate-800 text-slate-200'
                        : 'bg-blue-600 text-white border-blue-500 font-medium'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5 gap-4">
                      <span className="font-bold text-[11px] text-cyan-400">
                        {isAssistant ? 'WareMind AI Copilot' : 'Warehouse Supervisor'}
                      </span>
                      <div className="flex items-center gap-2">
                        {msg.confidenceScore && (
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/60">
                            {msg.confidenceScore}% Confidence
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                      </div>
                    </div>

                    {/* Markdown Formatted Text */}
                    <div className="space-y-2 whitespace-pre-line text-xs sm:text-sm">
                      {msg.content}
                    </div>

                    {/* Structured Table if available */}
                    {msg.tableData && (
                      <div className="mt-3 overflow-x-auto rounded-lg border border-slate-800">
                        <table className="w-full text-left text-xs bg-slate-950/80">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                              {msg.tableData.headers.map((h, i) => (
                                <th key={i} className="py-2 px-3">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800 text-slate-200">
                            {msg.tableData.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-slate-900">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="py-2 px-3 font-mono text-[11px]">{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Suggested Action Buttons */}
                    {msg.suggestedActions && (
                      <div className="flex flex-wrap gap-2 mt-3 pt-2.5 border-t border-slate-800">
                        {msg.suggestedActions.map((action, aIdx) => (
                          <Button
                            key={aIdx}
                            variant="secondary"
                            size="sm"
                            className="text-xs py-1"
                            onClick={() => handleActionClick(action.action)}
                          >
                            <Sparkles className="w-3 h-3 text-cyan-400 mr-1" />
                            {action.label}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <div className="h-8 w-8 rounded-xl bg-blue-600/30 text-cyan-400 flex items-center justify-center">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse delay-100" />
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse delay-200" />
                  <span className="text-[11px] text-slate-400 ml-2">Reasoning over warehouse state...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions Pills */}
          <div className="p-3 border-t border-slate-800/80 bg-slate-900/50">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap flex items-center gap-1 mr-1">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> Suggestions:
              </span>
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSendMessage(q)}
                  className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700 whitespace-nowrap transition-colors flex-shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 sm:p-4 border-t border-slate-800 bg-slate-900/90 flex items-center gap-2"
          >
            <Input
              placeholder="Ask WareMind anything (e.g., 'Which orders are at risk today?')..."
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              className="bg-slate-950 border-slate-700 text-xs sm:text-sm py-2.5"
            />
            <Button
              type="submit"
              variant="ai"
              size="md"
              disabled={!inputQuery.trim() || isTyping}
              icon={<Send className="w-4 h-4" />}
            >
              Send
            </Button>
          </form>
        </Card>

        {/* Right 1 Col: Live Warehouse Telemetry Sidecar */}
        <div className="space-y-4 hidden lg:block overflow-y-auto">
          <Card className="p-4 border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-blue-400" />
              Live Warehouse Context
            </h4>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between p-2 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400">Total Active Orders:</span>
                <span className="font-mono font-bold text-white">{orders.length}</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-rose-950/30 border border-rose-900/60">
                <span className="text-slate-300">Orders At SLA Risk:</span>
                <span className="font-mono font-bold text-rose-400">{orders.filter(o => o.slaStatus === 'At Risk').length} orders</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400">Active Pickers:</span>
                <span className="font-mono font-bold text-emerald-400">{pickers.filter(p => p.status === 'Active').length} on floor</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-amber-950/30 border border-amber-900/60">
                <span className="text-slate-300">Total Catalog SKUs:</span>
                <span className="font-mono font-bold text-amber-400">{skus.length} SKUs</span>
              </div>
            </div>
          </Card>

          <Card className="p-4 border-cyan-500/30 bg-gradient-to-b from-blue-950/30 to-indigo-950/30 space-y-2">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              LLM Decision Engine
            </h4>
            <p className="text-[11px] text-slate-300 leading-snug">
              Connected to real-time warehouse data telemetry and combinatorial optimization models.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};
