import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import './App.css';
import { LazyStore } from '@tauri-apps/plugin-store';

type Priority = 'high' | 'medium' | 'low';
type Tag = '工作' | '生活' | '学习' | '其他';

// 存储用的 Todo 类型（createdAt 为 string）
interface StoredTodo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
  priority: Priority;
  tag: Tag | null;
}

// 应用内用的 Todo 类型（createdAt 为 Date）
interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
  priority: Priority;
  tag: Tag | null;
}

type FilterType = 'all' | 'active' | 'completed';
type SortType = 'newest' | 'oldest' | 'name' | 'priority';
type TagFilter = 'all' | Tag;

// 渐变主题配置 - 柔和舒适且流动感明显
const gradientThemes = [
  { name: '紫梦', gradient: 'linear-gradient(135deg, #e0c3fc 0%, #c8a8f0 20%, #a78bfa 40%, #f0abfc 60%, #f9a8d4 80%, #fda4af 100%)' },
  { name: '海洋', gradient: 'linear-gradient(135deg, #a5f3fc 0%, #7dd3fc 20%, #38bdf8 40%, #34d399 60%, #a3e635 80%, #facc15 100%)' },
  { name: '日落', gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 25%, #ff6b6b 50%, #f9ca24 75%, #f0932b 100%)' },
  { name: '极光', gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 25%, #f0abfc 50%, #a38cfcff 75%, #a8edea 100%)' },
  { name: '森林', gradient: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 20%, #6ee7b7 40%, #34d399 60%, #10b981 80%, #059669 100%)' },
];

const prefsStore = new LazyStore('user_prefs.json');

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [currentTheme, setCurrentTheme] = useState(0);
  const [filter, setFilter] = useState<FilterType>('all');
  const [tagFilter, setTagFilter] = useState<TagFilter>('all');
  const [sort, setSort] = useState<SortType>('newest');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isAlwaysOnTop, setIsAlwaysOnTop] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [showImportExport, setShowImportExport] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const filterTabsRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null); // 新增：排序下拉菜单的引用
  const importExportDropdownRef = useRef<HTMLDivElement>(null); // 新增：导入导出下拉菜单的引用

  // 自动切换背景主题 - 30分钟
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTheme((prev) => {
        const newTheme = (prev + 1) % gradientThemes.length;
        prefsStore.set('theme', newTheme); // 保存主题设置
        prefsStore.save();
        return newTheme;
      });
    }, 30 * 60 * 1000); // 30分钟
    return () => clearInterval(interval);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (containerRef.current) {
      const { clientX, clientY } = e;
      const { left, top } = containerRef.current.getBoundingClientRect();
      const x = clientX - left;
      const y = clientY - top;
      containerRef.current.style.setProperty('--mouse-x', `${x}px`);
      containerRef.current.style.setProperty('--mouse-y', `${y}px`);
    }
  }, []);

  const switchTheme = () => {
    setCurrentTheme((prev) => {
      const newTheme = (prev + 1) % gradientThemes.length;
      prefsStore.set('theme', newTheme); // 保存主题设置
      prefsStore.save();
      return newTheme;
    });
  };

  useEffect(() => {
    // 加载待办事项、排序方式和主题设置
    const loadInitialData = async () => {
      try {
        // 加载待办事项
        const storedTodos = await window.electronAPI.getTodos();
        if (storedTodos) {
          const parsedTodos = storedTodos.map((todo: StoredTodo) => ({ 
            ...todo, 
            createdAt: new Date(todo.createdAt),
            // 兼容旧数据
            priority: todo.priority || 'medium',
            tag: todo.tag || null
          }));
          setTodos(parsedTodos);
        }

        // 加载排序方式
        const savedSort = await prefsStore.get<SortType>('sort');
        if (savedSort) {
          setSort(savedSort);
        }

        // 加载主题设置
        const savedTheme = await prefsStore.get<number>('theme');
        if (savedTheme !== undefined) {
          setCurrentTheme(savedTheme);
        }

      } catch (error) {
        console.error('加载数据失败:', error);
        setErrorMessage('加载数据失败，请重启应用');
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();

    // 获取初始置顶状态
    window.electronAPI.getAlwaysOnTop().then(setIsAlwaysOnTop).catch(console.error);

    // 获取初始最大化状态
    window.electronAPI.getMaximized().then(setIsMaximized).catch(console.error);

    // 监听窗口最大化状态变化
    window.electronAPI.onWindowMaximized((maximized) => {
      setIsMaximized(maximized);
    });
  }, []);

  useEffect(() => {
    if (!isLoading) {
      try {
        // 转换 Date 为 string 存储
        const todosToStore: StoredTodo[] = todos.map(todo => ({
          ...todo,
          createdAt: todo.createdAt.toISOString()
        }));
        window.electronAPI.setTodos(todosToStore);
      } catch (error) {
        console.error('保存待办事项失败:', error);
        setErrorMessage('保存数据失败');
        setTimeout(() => setErrorMessage(null), 3000);
      }
    }
  }, [todos, isLoading]);

  const handleToggleAlwaysOnTop = useCallback(async () => {
    const newState = await window.electronAPI.toggleAlwaysOnTop();
    setIsAlwaysOnTop(newState);
  }, []);

  const handleAddTodo = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim() !== '') {
      const newTodo: Todo = {
        id: crypto.randomUUID(),
        text: inputValue.trim(),
        completed: false,
        createdAt: new Date(),
        priority: 'medium',
        tag: null,
      };
      setTodos(prev => [newTodo, ...prev]);
      setInputValue('');
    }
  }, [inputValue]);

  const handleUpdatePriority = useCallback((id: string, priority: Priority) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { ...todo, priority } : todo
    ));
    setActiveMenuId(null);
  }, []);

  const handleUpdateTag = useCallback((id: string, tag: Tag | null) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { ...todo, tag } : todo
    ));
    setActiveMenuId(null);
  }, []);

  // 点击外部关闭菜单、排序下拉菜单和导入导出下拉菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // 关闭任务操作菜单
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenuId(null);
      }
      // 关闭排序下拉菜单
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
      // 关闭导入导出下拉菜单
      if (importExportDropdownRef.current && !importExportDropdownRef.current.contains(event.target as Node)) {
        setShowImportExport(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeMenuId, isSortOpen, showImportExport]); // 依赖项包含所有控制弹窗可见性的状态

  const handleClearCompleted = useCallback(() => {
    setTodos(prev => prev.filter(todo => !todo.completed));
  }, []);

  const handleDeleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }, []);

  const handleEditStart = useCallback((todo: Todo) => {
    if (todo.completed) return;
    setEditingId(todo.id);
    setEditValue(todo.text);
  }, []);

  const handleEditSave = useCallback(() => {
    if (editingId !== null && editValue.trim() !== '') {
      setTodos(prev => prev.map(todo => 
        todo.id === editingId ? { ...todo, text: editValue.trim() } : todo
      ));
      setEditingId(null);
      setEditValue('');
    }
  }, [editingId, editValue]);

  const handleEditCancel = useCallback(() => {
    setEditingId(null);
    setEditValue('');
  }, []);

  const handleEditKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleEditSave();
    } else if (e.key === 'Escape') {
      handleEditCancel();
    }
  }, [handleEditSave, handleEditCancel]);

  useEffect(() => {
    if (editingId !== null && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  // 快捷键支持
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + N 聚焦输入框
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        const input = document.querySelector('.todo-input') as HTMLInputElement;
        input?.focus();
      }
      // Delete 删除选中任务（当编辑时不触发）
      if (e.key === 'Delete' && editingId === null) {
        // 可以扩展为删除当前焦点任务
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingId]);

  // 优先级排序权重
  const priorityWeight: Record<Priority, number> = { high: 3, medium: 2, low: 1 };

  // 使用 useMemo 优化过滤和排序计算
  const filteredTodos = useMemo(() => {
    return todos.filter(todo => {
      // 状态筛选
      if (filter === 'active') return !todo.completed;
      if (filter === 'completed') return todo.completed;
      return true;
    }).filter(todo => {
      // 标签筛选
      if (tagFilter === 'all') return true;
      return todo.tag === tagFilter;
    }).sort((a, b) => {
      switch (sort) {
        case 'newest':
          return b.createdAt.getTime() - a.createdAt.getTime();
        case 'oldest':
          return a.createdAt.getTime() - b.createdAt.getTime();
        case 'name':
          return a.text.localeCompare(b.text, 'zh-CN');
        case 'priority':
          return priorityWeight[b.priority] - priorityWeight[a.priority];
        default:
          return 0;
      }
    });
  }, [todos, filter, tagFilter, sort]);

  // 使用 useMemo 优化统计计算
  const remainingTodos = useMemo(() => 
    todos.filter(todo => !todo.completed).length, 
    [todos]
  );
  
  const completedTodos = useMemo(() => 
    todos.filter(todo => todo.completed).length, 
    [todos]
  );

  // 数据导出
  const handleExport = () => {
    const dataStr = JSON.stringify(todos, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `todo-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 数据导入
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          const validTodos = imported.map((todo: StoredTodo) => ({
            ...todo,
            id: todo.id || crypto.randomUUID(),
            createdAt: new Date(todo.createdAt),
            priority: todo.priority || 'medium',
            tag: todo.tag || null,
          }));
          setTodos(validTodos);
          setErrorMessage('导入成功！');
          setTimeout(() => setErrorMessage(null), 2000);
        }
      } catch (error) {
        setErrorMessage('导入失败，请检查文件格式');
        setTimeout(() => setErrorMessage(null), 3000);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // 应用当前主题 - 丝滑过渡
  useEffect(() => {
    const body = document.body;
    let bg1 = body.querySelector('.bg-layer-1') as HTMLElement;
    let bg2 = body.querySelector('.bg-layer-2') as HTMLElement;
    
    // 初始化背景层
    if (!bg1) {
      bg1 = document.createElement('div');
      bg1.className = 'bg-layer bg-layer-1';
      bg1.style.background = gradientThemes[currentTheme].gradient;
      body.insertBefore(bg1, body.firstChild);
    }
    
    if (!bg2) {
      bg2 = document.createElement('div');
      bg2.className = 'bg-layer bg-layer-2';
      bg2.style.opacity = '0';
      body.insertBefore(bg2, body.firstChild);
    }
    
    // 判断当前显示的是哪一层
    const isBg1Visible = bg1.style.opacity !== '0';
    const currentBg = isBg1Visible ? bg1 : bg2;
    const nextBg = isBg1Visible ? bg2 : bg1;
    
    // 设置下一层背景并淡入
    nextBg.style.background = gradientThemes[currentTheme].gradient;
    nextBg.style.opacity = '1';
    
    // 当前层淡出
    currentBg.style.opacity = '0';
  }, [currentTheme]);

  return (
    <div 
      className="container" 
      ref={containerRef} 
      onMouseMove={handleMouseMove}
    >
      <div className="title-bar-drag-region" data-tauri-drag-region />
      <div className="window-controls">
        <button className="window-control-button minimize" onClick={() => window.electronAPI.minimizeWindow()} title="最小化">—</button>
        <button 
          className="window-control-button maximize" 
          onClick={() => window.electronAPI.maximizeWindow()} 
          title={isMaximized ? '还原' : '最大化'}
        >
          {isMaximized ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>
            </svg>
          ) : '◻'}
        </button>
        <button className="window-control-button close" onClick={() => window.electronAPI.closeWindow()} title="关闭">✕</button>
      </div>
      <div className="content">
        <div className="title-bar">
          <h1 className="title">To-Do待办</h1>
          <div className="header-controls">
            <button className="theme-button" onClick={switchTheme} title={`切换主题: ${gradientThemes[currentTheme].name}`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"/>
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
              </svg>
            </button>
            <button 
              className={`pin-button ${isAlwaysOnTop ? 'active' : ''}`} 
              onClick={handleToggleAlwaysOnTop} 
              title={isAlwaysOnTop ? '取消置顶' : '置顶窗口'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill={isAlwaysOnTop ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 17.5V22M10 17.5h4M14.5 3.5L18 7l-8.5 8.5a2.12 2.12 0 0 1-3 0v0a2.12 2.12 0 0 1 0-3L14.5 3.5z"/>
              </svg>
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="error-toast">
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="input-container">
          <input
            type="text"
            className="todo-input"
            placeholder="添加新任务，按 Enter 确认..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleAddTodo}
          />
        </div>

        <div className="filter-section">
          <div className="filter-tabs" ref={filterTabsRef}>
            <div className="filter-indicator" data-active={filter} />
            <button 
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
              data-filter="all"
            >
              全部 ({todos.length})
            </button>
            <button 
              className={`filter-tab ${filter === 'active' ? 'active' : ''}`}
              onClick={() => setFilter('active')}
              data-filter="active"
            >
              未完成 ({remainingTodos})
            </button>
            <button 
              className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
              data-filter="completed"
            >
              已完成 ({completedTodos})
            </button>
          </div>
          <div className={`sort-dropdown ${isSortOpen ? 'open' : ''}`} ref={sortDropdownRef}>
            <button 
              className="sort-trigger"
              onClick={() => setIsSortOpen(!isSortOpen)}
              title="排序方式"
            >
              <span>{sort === 'newest' ? '最新创建' : sort === 'oldest' ? '最早创建' : sort === 'name' ? '按名称' : '按优先级'}</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>
            <div className="sort-menu">
              <button 
                className={`sort-option ${sort === 'newest' ? 'active' : ''}`}
                onClick={() => { setSort('newest'); prefsStore.set('sort', 'newest'); prefsStore.save(); setIsSortOpen(false); }}
              >
                最新创建
              </button>
              <button 
                className={`sort-option ${sort === 'oldest' ? 'active' : ''}`}
                onClick={() => { setSort('oldest'); prefsStore.set('sort', 'oldest'); prefsStore.save(); setIsSortOpen(false); }}
              >
                最早创建
              </button>
              <button 
                className={`sort-option ${sort === 'name' ? 'active' : ''}`}
                onClick={() => { setSort('name'); prefsStore.set('sort', 'name'); prefsStore.save(); setIsSortOpen(false); }}
              >
                按名称
              </button>
              <button 
                className={`sort-option ${sort === 'priority' ? 'active' : ''}`}
                onClick={() => { setSort('priority'); prefsStore.set('sort', 'priority'); prefsStore.save(); setIsSortOpen(false); }}
              >
                按优先级
              </button>
            </div>
          </div>
          <div className={`sort-dropdown ${showImportExport ? 'open' : ''}`} ref={importExportDropdownRef}>
            <button 
              className="sort-trigger"
              onClick={() => setShowImportExport(!showImportExport)}
              title="数据管理"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
            </button>
            <div className="sort-menu">
              <button className="sort-option" onClick={handleExport}>
                导出数据
              </button>
              <button className="sort-option" onClick={() => fileInputRef.current?.click()}>
                导入数据
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={handleImport}
            />
          </div>
        </div>

        <div className="tag-filter-bar">
          <button 
            className={`tag-filter-btn ${tagFilter === 'all' ? 'active' : ''}`}
            onClick={() => setTagFilter('all')}
          >
            全部标签
          </button>
          {(['工作', '生活', '学习', '其他'] as Tag[]).map(tag => (
            <button
              key={tag}
              className={`tag-filter-btn ${tagFilter === tag ? 'active' : ''}`}
              onClick={() => setTagFilter(tag)}
            >
              {tag}
            </button>
          ))}
        </div>

        <ul className="todo-list">
          {filteredTodos.length === 0 ? (
            <li className="empty-state">
              <div className="empty-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 11l3 3L22 4"/>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                </svg>
              </div>
              <p className="empty-title">
                {filter === 'completed' ? '还没有已完成的任务' : 
                 filter === 'active' ? '没有待办事项，太棒了！' : 
                 '开始记录你的第一个任务'}
              </p>
              <p className="empty-hint">
                {filter === 'completed' ? '完成任务后会在这里显示' : 
                 filter === 'active' ? '享受你的自由时光吧' : 
                 '在上方输入框输入任务，按 Enter 添加'}
              </p>
            </li>
          ) : (
            filteredTodos.map(todo => (
              <li 
                key={todo.id} 
                className={`todo-item ${todo.completed ? 'completed' : ''} ${editingId === todo.id ? 'editing' : ''}`}
                onDoubleClick={() => !todo.completed && handleEditStart(todo)}
              >
                <label className="checkbox-container">
                  <input type="checkbox" checked={todo.completed} onChange={() => {
                      const newTodos = todos.map(t => t.id === todo.id ? {...t, completed: !t.completed} : t);
                      setTodos(newTodos);
                  }} />
                  <span className="checkmark"></span>
                </label>
                {editingId === todo.id ? (
                  <input
                    ref={editInputRef}
                    type="text"
                    className="todo-edit-input"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={handleEditKeyDown}
                    onBlur={handleEditSave}
                  />
                ) : (
                  <div className="todo-content">
                    <span className="todo-text" title="双击编辑">{todo.text}</span>
                  </div>
                )}
                
                {/* 任务操作菜单 */}
                <div className="todo-actions" ref={activeMenuId === todo.id ? menuRef : null}>
                  <button 
                    className="action-btn priority-action" 
                    onClick={() => setActiveMenuId(activeMenuId === todo.id ? null : todo.id)}
                    title="设置优先级和标签"
                  >
                    <span className={`priority-dot-small ${todo.priority}`} />
                    {todo.tag && <span className="tag-dot">{todo.tag[0]}</span>}
                  </button>
                  
                  {activeMenuId === todo.id && (
                    <div className="task-menu">
                      <div className="menu-section">
                        <span className="menu-label">优先级</span>
                        <div className="menu-options">
                          <button 
                            className={`menu-option ${todo.priority === 'high' ? 'active' : ''}`}
                            onClick={() => handleUpdatePriority(todo.id, 'high')}
                          >
                            <span className="priority-dot high" />
                            高
                          </button>
                          <button 
                            className={`menu-option ${todo.priority === 'medium' ? 'active' : ''}`}
                            onClick={() => handleUpdatePriority(todo.id, 'medium')}
                          >
                            <span className="priority-dot medium" />
                            中
                          </button>
                          <button 
                            className={`menu-option ${todo.priority === 'low' ? 'active' : ''}`}
                            onClick={() => handleUpdatePriority(todo.id, 'low')}
                          >
                            <span className="priority-dot low" />
                            低
                          </button>
                        </div>
                      </div>
                      <div className="menu-divider" />
                      <div className="menu-section">
                        <span className="menu-label">标签</span>
                        <div className="menu-options">
                          <button 
                            className={`menu-option ${todo.tag === null ? 'active' : ''}`}
                            onClick={() => handleUpdateTag(todo.id, null)}
                          >
                            无
                          </button>
                          {(['工作', '生活', '学习', '其他'] as Tag[]).map(tag => (
                            <button 
                              key={tag}
                              className={`menu-option ${todo.tag === tag ? 'active' : ''}`}
                              onClick={() => handleUpdateTag(todo.id, tag)}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button 
                  className="delete-button" 
                  onClick={() => handleDeleteTodo(todo.id)}
                  title="删除"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="footer">
          <span className="todo-count">{remainingTodos} 个项目未完成</span>
          <button className="clear-completed" onClick={handleClearCompleted}>
            清空已完成
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
