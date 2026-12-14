import { useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import {
  AlertCircle, AlertOctagon, AlertTriangle, BarChart3, Bell, ChevronDown, CircleDollarSign,
  Edit, LayoutDashboard, LogOut, Menu, Pencil, Plus, Search, Settings, Target, Trash2, WalletCards, X
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import './App.css'
import './SmartSpend.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const COLORS = ['#6c63ff', '#22c55e', '#f59e0b', '#ef4444', '#38bdf8', '#ec4899']

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0)

const monthValue = () => new Date().toISOString().slice(0, 7)

function App() {
  const [token, setToken] = useState(localStorage.getItem('smartspend_token') || '')
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('smartspend_user') || 'null'))
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' })
  const [authError, setAuthError] = useState('')
  const [activePage, setActivePage] = useState('Overview')
  const [mobileNav, setMobileNav] = useState(false)
  const [summary, setSummary] = useState({
    income: 0, expenses: 0, balance: 0, monthlyIncome: 0, monthlyExpenses: 0,
    categoryBreakdown: [], monthlyTrend: [], recentTransactions: []
  })
  const [transactions, setTransactions] = useState([])
  const [budgets, setBudgets] = useState([])
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [transactionModal, setTransactionModal] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [budgetModal, setBudgetModal] = useState(false)
  const [notice, setNotice] = useState('')
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false)
  const notificationButtonRef = useRef(null)

  const api = useMemo(() => axios.create({
    baseURL: API,
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  }), [token])

  const loadNotifications = async () => {
    if (!token) return
    try {
      const [notificationsRes, unreadRes] = await Promise.all([
        api.get('/notifications', { params: { limit: 20 } }),
        api.get('/notifications/unread-count')
      ])
      setNotifications(notificationsRes.data.notifications || [])
      setUnreadCount(unreadRes.data.count || 0)
    } catch (error) {
      // Notifications are non-critical — don't block the rest of the app
    }
  }

  const loadData = async () => {
    if (!token) return
    try {
      const [summaryRes, transactionsRes, budgetsRes] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/transactions'),
        api.get('/budgets', { params: { month: monthValue() } })
      ])
      setSummary(summaryRes.data)
      setTransactions(transactionsRes.data)
      setBudgets(budgetsRes.data)
      loadNotifications()
    } catch (error) {
      setNotice(error.response?.data?.message || 'Unable to connect to the server')
    }
  }

  useEffect(() => {
    loadData()
  }, [token])

  useEffect(() => {
    if (!token) return undefined
    const intervalId = setInterval(() => { loadNotifications() }, 30000)
    return () => clearInterval(intervalId)
  }, [token])

  useEffect(() => {
    const handler = (event) => {
      if (notificationButtonRef.current && !notificationButtonRef.current.contains(event.target)) {
        setNotificationPanelOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const markNotificationRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`)
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)))
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch (error) {
      // ignore optimistic UI failures silently
    }
  }

  const markAllNotificationsRead = async () => {
    try {
      await api.patch('/notifications/read-all')
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch (error) {
      // ignore failures
    }
  }

  const toggleNotificationPanel = () => {
    setNotificationPanelOpen((prev) => {
      const next = !prev
      if (next) loadNotifications()
      return next
    })
  }

  const handleAuth = async (event) => {
    event.preventDefault()
    setAuthError('')
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register'
      const { data } = await api.post(endpoint, authForm)
      localStorage.setItem('smartspend_token', data.token)
      localStorage.setItem('smartspend_user', JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)
    } catch (error) {
      setAuthError(error.response?.data?.message || 'Unable to connect to the server')
    }
  }

  const logout = () => {
    localStorage.removeItem('smartspend_token')
    localStorage.removeItem('smartspend_user')
    setToken('')
    setUser(null)
  }

  if (!token) {
    return (
      <main className="auth-page">
        <section className="auth-brand">
          <div className="brand-mark"><WalletCards size={27} /></div>
          <h1>Smart<span>Spend</span></h1>
          <p>Know where your money goes.</p>
        </section>
        <section className="auth-card">
          <h2>{authMode === 'login' ? 'Welcome back' : 'Create account'}</h2>
          <p>{authMode === 'login' ? 'Sign in to manage your finances.' : 'Start taking control of your money.'}</p>
          <form onSubmit={handleAuth}>
            {authMode === 'register' && (
              <label>Full name<input value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} required /></label>
            )}
            <label>Email address<input type="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} required /></label>
            <label>Password<input type="password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} minLength={6} required /></label>
            {authError && <div className="auth-error">{authError}</div>}
            <button className="primary-button" type="submit">{authMode === 'login' ? 'Sign in' : 'Create account'}</button>
          </form>
          <button className="auth-switch" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
            {authMode === 'login' ? 'New to SmartSpend? Create account' : 'Already have an account? Sign in'}
          </button>
        </section>
      </main>
    )
  }

  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase())
    const matchesType = typeFilter === 'all' || item.type === typeFilter
    return matchesSearch && matchesType
  })

  const navItems = [
    ['Overview', LayoutDashboard], ['Transactions', CircleDollarSign], ['Budgets', Target], ['Reports', BarChart3]
  ]

  const saveTransaction = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const payload = {
      title: form.get('title'), type: form.get('type'), amount: Number(form.get('amount')),
      category: form.get('category'), date: form.get('date'), note: form.get('note')
    }
    try {
      if (editingTransaction) {
        await api.put(`/transactions/${editingTransaction._id}`, payload)
      } else {
        await api.post('/transactions', payload)
      }
      setTransactionModal(false)
      setEditingTransaction(null)
      loadData()
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not save transaction')
    }
  }

  const deleteTransaction = async (id) => {
    await api.delete(`/transactions/${id}`)
    loadData()
  }

  const saveBudget = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      await api.post('/budgets', {
        month: monthValue(), category: form.get('category'), limit: Number(form.get('limit'))
      })
      setBudgetModal(false)
      loadData()
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not save budget')
    }
  }

  const openAddTransaction = () => {
    setEditingTransaction(null)
    setTransactionModal(true)
  }

  const openEditTransaction = (transaction) => {
    setEditingTransaction(transaction)
    setTransactionModal(true)
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark"><WalletCards size={23} /></div>
          <span>Smart<span>Spend</span></span>
          <button className="close-nav" onClick={() => setMobileNav(false)}><X size={20} /></button>
        </div>
        <nav>
          {navItems.map(([label, Icon]) => (
            <button key={label} className={activePage === label ? 'active' : ''} onClick={() => { setActivePage(label); setMobileNav(false) }}>
              <Icon size={19} />{label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button><Settings size={19} />Settings</button>
          <button onClick={logout}><LogOut size={19} />Log out</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileNav(true)}><Menu size={22} /></button>
          <div>
            <p className="eyebrow">Personal finance</p>
            <h1>{activePage}</h1>
          </div>
          <div className="topbar-actions">
            <div className="notification-wrap" ref={notificationButtonRef}>
              <button className="icon-button notification-button" onClick={toggleNotificationPanel} aria-label="Notifications">
                <Bell size={20} />
                {unreadCount > 0 && <span className="notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
              </button>
              {notificationPanelOpen && <NotificationPanel notifications={notifications} unreadCount={unreadCount} onMarkRead={markNotificationRead} onMarkAllRead={markAllNotificationsRead} onClose={() => setNotificationPanelOpen(false)} />}
            </div>
            <div className="profile"><div className="avatar">{user?.name?.[0]?.toUpperCase()}</div><span>{user?.name}</span><ChevronDown size={16} /></div>
          </div>
        </header>

        {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice('')}><X size={16} /></button></div>}

        {activePage === 'Overview' && (
          <>
            <section className="summary-grid">
              <SummaryCard label="Total income" value={summary.income} tone="green" />
              <SummaryCard label="Total expenses" value={summary.expenses} tone="orange" />
              <SummaryCard label="Available balance" value={summary.balance} tone="purple" />
              <SummaryCard label="This month" value={summary.monthlyExpenses} tone="blue" />
            </section>

            <section className="dashboard-grid">
              <article className="panel chart-panel">
                <PanelHeading title="Cash flow" subtitle="Income vs expenses" />
                <div className="chart-wrap">
                  {summary.monthlyTrend.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={summary.monthlyTrend}>
                        <defs><linearGradient id="income" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6c63ff" stopOpacity={0.28}/><stop offset="95%" stopColor="#6c63ff" stopOpacity={0}/></linearGradient></defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8c93a1' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8c93a1' }} />
                        <Tooltip />
                        <Area type="monotone" dataKey="income" stroke="#6c63ff" strokeWidth={3} fill="url(#income)" />
                        <Area type="monotone" dataKey="expense" stroke="#f59e0b" strokeWidth={3} fill="transparent" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : <EmptyChart text="Add transactions to see your cash flow" />}
                </div>
              </article>

              <article className="panel category-panel">
                <PanelHeading title="Expense breakdown" subtitle="By category" />
                <div className="pie-wrap">
                  {summary.categoryBreakdown.length ? (
                    <><ResponsiveContainer width="100%" height={190}><PieChart><Pie data={summary.categoryBreakdown} dataKey="amount" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3}>{summary.categoryBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
                    <div className="legend">{summary.categoryBreakdown.slice(0, 5).map((item, i) => <div key={item.name}><span style={{ background: COLORS[i] }} /><p>{item.name}</p><strong>{formatCurrency(item.amount)}</strong></div>)}</div></>
                  ) : <EmptyChart text="No expense data yet" />}
                </div>
              </article>
            </section>

            <section className="panel recent-panel">
              <PanelHeading title="Recent transactions" subtitle="Latest financial activity" action={<button className="text-button" onClick={() => setActivePage('Transactions')}>View all</button>} />
              <TransactionTable transactions={summary.recentTransactions} onDelete={deleteTransaction} compact />
            </section>
          </>
        )}

        {activePage === 'Transactions' && (
          <section className="panel transactions-page">
            <div className="page-toolbar">
              <div className="search-box"><Search size={18} /><input placeholder="Search transactions" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}><option value="all">All types</option><option value="income">Income</option><option value="expense">Expense</option></select>
              <button className="primary-button small" onClick={openAddTransaction}><Plus size={18} />Add transaction</button>
            </div>
            <TransactionTable transactions={filteredTransactions} onDelete={deleteTransaction} onEdit={openEditTransaction} />
          </section>
        )}

        {activePage === 'Budgets' && (
          <section className="budgets-page">
            <div className="section-heading"><div><h2>Monthly budgets</h2><p>Track spending against category limits</p></div><button className="primary-button small" onClick={() => setBudgetModal(true)}><Plus size={18} />Set budget</button></div>
            {budgets.length ? <div className="budget-grid">{budgets.map((budget) => {
              const percent = budget.limit ? Math.round((budget.spent / budget.limit) * 100) : 0
              return <article className="budget-card" key={budget._id}><div className="budget-card-top"><div className="category-icon">{budget.category[0]}</div><div><h3>{budget.category}</h3><p>{formatCurrency(budget.spent)} of {formatCurrency(budget.limit)}</p></div><strong className={percent >= 100 ? 'danger' : ''}>{percent}%</strong></div><div className="progress"><span style={{ width: `${Math.min(percent, 100)}%` }} /></div><p className="remaining">{formatCurrency(Math.max(budget.remaining, 0))} remaining</p></article>
            })}</div> : <article className="panel empty-state"><Target size={38} /><h3>No budgets set</h3><p>Create a category budget for this month.</p><button className="primary-button small" onClick={() => setBudgetModal(true)}>Set first budget</button></article>}
          </section>
        )}

        {activePage === 'Reports' && (
          <section className="reports-grid">
            <article className="panel"><PanelHeading title="Monthly income vs expenses" subtitle="Six-month overview" /><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={summary.monthlyTrend}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="income" fill="#6c63ff" radius={[5, 5, 0, 0]} /><Bar dataKey="expense" fill="#f59e0b" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></article>
            <article className="panel"><PanelHeading title="Spending by category" subtitle="Current month" /><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={summary.categoryBreakdown} layout="vertical"><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" hide /><YAxis type="category" dataKey="name" width={90} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="amount" fill="#6c63ff" radius={[0, 5, 5, 0]} /></BarChart></ResponsiveContainer></div></article>
          </section>
        )}
      </main>

      {transactionModal && <Modal title={editingTransaction ? 'Edit transaction' : 'Add transaction'} onClose={() => { setTransactionModal(false); setEditingTransaction(null) }}><form className="modal-form" onSubmit={saveTransaction}><label>Title<input name="title" defaultValue={editingTransaction?.title || ''} placeholder="e.g. Grocery shopping" required /></label><div className="form-row"><label>Type<select name="type" defaultValue={editingTransaction?.type || 'expense'}><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Amount<input name="amount" type="number" min="1" step="0.01" defaultValue={editingTransaction?.amount || ''} placeholder="0" required /></label></div><div className="form-row"><label>Category<input name="category" defaultValue={editingTransaction?.category || ''} placeholder="Food, Salary, Rent..." required /></label><label>Date<input name="date" type="date" defaultValue={editingTransaction ? new Date(editingTransaction.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)} required /></label></div><label>Note<textarea name="note" defaultValue={editingTransaction?.note || ''} placeholder="Optional details" /></label><button className="primary-button" type="submit">{editingTransaction ? 'Update transaction' : 'Save transaction'}</button></form></Modal>}

      {budgetModal && <Modal title="Set monthly budget" onClose={() => setBudgetModal(false)}><form className="modal-form" onSubmit={saveBudget}><label>Category<input name="category" placeholder="Food, Transport, Shopping..." required /></label><label>Monthly limit<input name="limit" type="number" min="1" step="0.01" placeholder="0" required /></label><button className="primary-button" type="submit">Save budget</button></form></Modal>}
    </div>
  )
}

function SummaryCard({ label, value, tone }) {
  return <article className="summary-card"><div className={`summary-icon ${tone}`}><CircleDollarSign size={21} /></div><div><p>{label}</p><h2>{formatCurrency(value)}</h2></div></article>
}

const NOTIFICATION_META = {
  budget_warning: { Icon: AlertTriangle, className: 'budget-warning', label: 'Budget warning' },
  budget_exceeded: { Icon: AlertCircle, className: 'budget-exceeded', label: 'Budget exceeded' },
  monthly_budget_exceeded: { Icon: AlertOctagon, className: 'budget-exceeded', label: 'Monthly budget' },
  transaction_created: { Icon: Plus, className: 'transaction-created', label: 'Transaction added' },
  transaction_updated: { Icon: Edit, className: 'transaction-updated', label: 'Transaction updated' },
  transaction_deleted: { Icon: Trash2, className: 'transaction-deleted', label: 'Transaction deleted' },
}

function NotificationPanel({ notifications, unreadCount, onMarkRead, onMarkAllRead }) {
  return (
    <div className="notification-panel" role="dialog" aria-label="Notifications">
      <div className="notification-panel-head">
        <div><h3>Notifications</h3><p>{unreadCount ? `${unreadCount} unread` : 'All caught up'}</p></div>
        {unreadCount > 0 && <button className="text-button" onClick={onMarkAllRead}>Mark all as read</button>}
      </div>
      {notifications.length ? (
        <div className="notification-list">
          {notifications.map((item) => {
            const meta = NOTIFICATION_META[item.type] || { Icon: Bell, className: 'other', label: item.type }
            return (
              <button key={item._id} className={`notification-item ${item.read ? 'read' : 'unread'}`} onClick={() => !item.read && onMarkRead(item._id)}>
                <span className={`notification-icon ${meta.className}`}><meta.Icon size={18} /></span>
                <span className="notification-body">
                  <span className="notification-title">{item.title}</span>
                  <span className="notification-message">{item.message}</span>
                  <span className="notification-meta">
                    <span className="notification-type">{meta.label}</span>
                    <span>{new Date(item.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                  </span>
                </span>
                {!item.read && <span className="unread-dot" />}
              </button>
            )
          })}
        </div>
      ) : (
        <div className="notification-empty"><Bell size={34} /><h4>No notifications yet</h4><p>Budget alerts and transaction updates will appear here.</p></div>
      )}
    </div>
  )
}

function PanelHeading({ title, subtitle, action }) {
  return <div className="panel-heading"><div><h2>{title}</h2><p>{subtitle}</p></div>{action}</div>
}

function EmptyChart({ text }) {
  return <div className="empty-chart"><BarChart3 size={32} /><p>{text}</p></div>
}

function TransactionTable({ transactions, onDelete, onEdit, compact = false }) {
  if (!transactions.length) return <div className="empty-table">No transactions found</div>
  return <div className="transaction-table"><div className="table-head"><span>Transaction</span><span>Category</span><span>Date</span><span>Amount</span>{!compact && <span></span>}</div>{transactions.map((item) => <div className="table-row" key={item._id}><div className="transaction-name"><div className={`transaction-icon ${item.type}`}>{item.title[0]?.toUpperCase()}</div><div><strong>{item.title}</strong><small>{item.note || item.type}</small></div></div><span className="category-pill">{item.category}</span><span>{new Date(item.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span><strong className={item.type === 'income' ? 'income-text' : 'expense-text'}>{item.type === 'income' ? '+' : '-'} {formatCurrency(item.amount)}</strong>{!compact && <div className="row-actions"><button className="delete-button" type="button" onClick={() => onEdit(item)}><Pencil size={16} /></button><button className="delete-button" type="button" onClick={() => onDelete(item._id)}><Trash2 size={17} /></button></div>}</div>)}</div>
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={(e) => e.stopPropagation()}><div className="modal-heading"><h2>{title}</h2><button onClick={onClose}><X size={20} /></button></div>{children}</div></div>
}

export default App
