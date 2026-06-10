import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';

// 注册Chart.js组件
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

// API基础URL
const API_BASE_URL = 'http://localhost:3000';

function App() {
  // 状态管理
  const [activeTab, setActiveTab] = useState('dashboard');
  const [words, setWords] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // 表单状态
  const [wordForm, setWordForm] = useState({
    word: '',
    meaning: '',
    pronunciation: '',
    example: '',
    category: '基础词汇',
    difficulty: '初级'
  });
  const [userForm, setUserForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user'
  });
  
  // 编辑状态
  const [editingWordId, setEditingWordId] = useState(null);
  const [editingUserId, setEditingUserId] = useState(null);
  
  // 模态框状态
  const [showWordModal, setShowWordModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);

  // 模拟数据 - 当API不可用时使用
  const mockWords = [
    { id: 1, word: 'apple', meaning: '苹果', pronunciation: '/ˈæpl/', example: 'I eat an apple every day.', category: '基础词汇', difficulty: '初级' },
    { id: 2, word: 'banana', meaning: '香蕉', pronunciation: '/bəˈnɑːnə/', example: 'Bananas are rich in potassium.', category: '基础词汇', difficulty: '初级' },
    { id: 3, word: 'computer', meaning: '计算机', pronunciation: '/kəmˈpjuːtər/', example: 'I use a computer for work.', category: '科技词汇', difficulty: '中级' },
    { id: 4, word: 'programming', meaning: '编程', pronunciation: '/ˈproʊɡræmɪŋ/', example: 'Programming is fun.', category: '科技词汇', difficulty: '高级' },
  ];

  const mockUsers = [
    { id: 1, username: 'admin', email: 'admin@example.com', role: 'admin' },
    { id: 2, username: 'user1', email: 'user1@example.com', role: 'user' },
    { id: 3, username: 'user2', email: 'user2@example.com', role: 'user' },
  ];

  // 加载数据
  useEffect(() => {
    fetchWords();
    fetchUsers();
  }, []);

  // 获取单词列表
  const fetchWords = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${API_BASE_URL}/words`);
      setWords(response.data);
    } catch (err) {
      console.error('Error fetching words:', err);
      // 使用模拟数据
      setWords(mockWords);
    } finally {
      setLoading(false);
    }
  };

  // 获取用户列表
  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${API_BASE_URL}/users`);
      setUsers(response.data);
    } catch (err) {
      console.error('Error fetching users:', err);
      // 使用模拟数据
      setUsers(mockUsers);
    } finally {
      setLoading(false);
    }
  };

  // 处理单词表单变更
  const handleWordChange = (e) => {
    const { name, value } = e.target;
    setWordForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // 处理用户表单变更
  const handleUserChange = (e) => {
    const { name, value } = e.target;
    setUserForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // 处理单词表单提交
  const handleWordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      if (editingWordId) {
        // 更新单词
        await axios.put(`${API_BASE_URL}/words/${editingWordId}`, wordForm);
        setSuccess('单词更新成功');
        setEditingWordId(null);
      } else {
        // 创建单词
        await axios.post(`${API_BASE_URL}/words`, wordForm);
        setSuccess('单词添加成功');
      }
      setWordForm({ word: '', meaning: '', pronunciation: '', example: '', category: '基础词汇', difficulty: '初级' });
      setShowWordModal(false);
      fetchWords();
    } catch (err) {
      setError('操作失败，请重试');
      console.error('Error saving word:', err);
    } finally {
      setLoading(false);
    }
  };

  // 处理用户表单提交
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      if (editingUserId) {
        // 更新用户
        await axios.put(`${API_BASE_URL}/users/${editingUserId}`, userForm);
        setSuccess('用户更新成功');
        setEditingUserId(null);
      } else {
        // 创建用户
        await axios.post(`${API_BASE_URL}/users`, userForm);
        setSuccess('用户添加成功');
      }
      setUserForm({ username: '', email: '', password: '', role: 'user' });
      setShowUserModal(false);
      fetchUsers();
    } catch (err) {
      setError('操作失败，请重试');
      console.error('Error saving user:', err);
    } finally {
      setLoading(false);
    }
  };

  // 编辑单词
  const handleEditWord = (word) => {
    setWordForm(word);
    setEditingWordId(word.id);
    setShowWordModal(true);
  };

  // 编辑用户
  const handleEditUser = (user) => {
    setUserForm(user);
    setEditingUserId(user.id);
    setShowUserModal(true);
  };

  // 删除单词
  const handleDeleteWord = async (id) => {
    if (!window.confirm('确定要删除这个单词吗？')) return;
    
    setLoading(true);
    setError('');
    try {
      await axios.delete(`${API_BASE_URL}/words/${id}`);
      setSuccess('单词删除成功');
      fetchWords();
    } catch (err) {
      setError('删除失败，请重试');
      console.error('Error deleting word:', err);
    } finally {
      setLoading(false);
    }
  };

  // 删除用户
  const handleDeleteUser = async (id) => {
    if (!window.confirm('确定要删除这个用户吗？')) return;
    
    setLoading(true);
    setError('');
    try {
      await axios.delete(`${API_BASE_URL}/users/${id}`);
      setSuccess('用户删除成功');
      fetchUsers();
    } catch (err) {
      setError('删除失败，请重试');
      console.error('Error deleting user:', err);
    } finally {
      setLoading(false);
    }
  };

  // 打开添加单词模态框
  const openAddWordModal = () => {
    setWordForm({ word: '', meaning: '', pronunciation: '', example: '', category: '基础词汇', difficulty: '初级' });
    setEditingWordId(null);
    setShowWordModal(true);
  };

  // 打开添加用户模态框
  const openAddUserModal = () => {
    setUserForm({ username: '', email: '', password: '', role: 'user' });
    setEditingUserId(null);
    setShowUserModal(true);
  };

  // 渲染仪表盘页面
  const renderDashboard = () => {
    // 用户增长趋势数据
    const userGrowthData = {
      labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
      datasets: [
        {
          label: '用户数量',
          data: [120, 190, 300, 500, 600, 750],
          borderColor: 'rgba(75, 192, 192, 1)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.1
        }
      ]
    };

    // 单词分类分布数据
    const wordCategoryData = {
      labels: ['基础词汇', '进阶词汇', '专业词汇', '常用短语', '习语表达'],
      datasets: [
        {
          label: '单词数量',
          data: [300, 200, 150, 100, 50],
          backgroundColor: [
            'rgba(255, 99, 132, 0.6)',
            'rgba(54, 162, 235, 0.6)',
            'rgba(255, 206, 86, 0.6)',
            'rgba(75, 192, 192, 0.6)',
            'rgba(153, 102, 255, 0.6)'
          ]
        }
      ]
    };

    return (
      <div className="dashboard">
        <h4 className="mb-4">仪表盘</h4>
        
        {/* 统计卡片 */}
        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card p-4">
              <div className="card-body">
                <h5 className="card-title">总用户数</h5>
                <p className="card-text display-4">{users.length}</p>
                <a href="#" className="text-primary">查看详情</a>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card p-4">
              <div className="card-body">
                <h5 className="card-title">总单词数</h5>
                <p className="card-text display-4">{words.length}</p>
                <a href="#" className="text-primary">查看详情</a>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card p-4">
              <div className="card-body">
                <h5 className="card-title">今日新增</h5>
                <p className="card-text display-4">5</p>
                <a href="#" className="text-primary">查看详情</a>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card p-4">
              <div className="card-body">
                <h5 className="card-title">活跃用户</h5>
                <p className="card-text display-4">12</p>
                <a href="#" className="text-primary">查看详情</a>
              </div>
            </div>
          </div>
        </div>

        {/* 图表区域 */}
        <div className="row mb-4">
          <div className="col-md-6">
            <div className="card p-4">
              <div className="card-body">
                <h5 className="card-title">用户增长趋势</h5>
                <div className="mt-4" style={{ height: '300px' }}>
                  <Line data={userGrowthData} />
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card p-4">
              <div className="card-body">
                <h5 className="card-title">单词分类分布</h5>
                <div className="mt-4" style={{ height: '300px' }}>
                  <Pie data={wordCategoryData} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 最近数据 */}
        <div className="card p-4">
          <div className="card-body">
            <h5 className="card-title">最近添加的单词</h5>
            <div className="mt-4">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>单词</th>
                    <th>含义</th>
                    <th>分类</th>
                    <th>难度</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {words.slice(0, 5).map(word => (
                    <tr key={word.id}>
                      <td>{word.word}</td>
                      <td>{word.meaning}</td>
                      <td>{word.category}</td>
                      <td>{word.difficulty}</td>
                      <td>
                        <button className="btn btn-sm btn-primary mr-2" onClick={() => handleEditWord(word)}>
                          编辑
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDeleteWord(word.id)}>
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 渲染用户管理页面
  const renderUserManagement = () => (
    <div className="user-management">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>用户管理</h4>
        <button className="btn btn-primary" onClick={openAddUserModal}>
          添加用户
        </button>
      </div>
      
      {error && <div className="alert alert-danger mb-4">{error}</div>}
      {success && <div className="alert alert-success mb-4">{success}</div>}
      
      <div className="card">
        <div className="card-body">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>ID</th>
                <th>用户名</th>
                <th>邮箱</th>
                <th>角色</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>{user.role === 'admin' ? '管理员' : '普通用户'}</td>
                  <td>
                    <button className="btn btn-sm btn-primary mr-2" onClick={() => handleEditUser(user)}>
                      编辑
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDeleteUser(user.id)}>
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // 渲染单词管理页面
  const renderWordManagement = () => (
    <div className="word-management">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>单词管理</h4>
        <button className="btn btn-primary" onClick={openAddWordModal}>
          添加单词
        </button>
      </div>
      
      {error && <div className="alert alert-danger mb-4">{error}</div>}
      {success && <div className="alert alert-success mb-4">{success}</div>}
      
      <div className="card">
        <div className="card-body">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>ID</th>
                <th>单词</th>
                <th>含义</th>
                <th>发音</th>
                <th>分类</th>
                <th>难度</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {words.map(word => (
                <tr key={word.id}>
                  <td>{word.id}</td>
                  <td>{word.word}</td>
                  <td>{word.meaning}</td>
                  <td>{word.pronunciation}</td>
                  <td>{word.category}</td>
                  <td>{word.difficulty}</td>
                  <td>
                    <button className="btn btn-sm btn-primary mr-2" onClick={() => handleEditWord(word)}>
                      编辑
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDeleteWord(word.id)}>
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // 渲染对战管理页面
  const renderBattleManagement = () => (
    <div className="battle-management">
      <h4 className="mb-4">对战管理</h4>
      
      <div className="card">
        <div className="card-body">
          <h5 className="card-title">对战记录</h5>
          <table className="table table-striped mt-3">
            <thead>
              <tr>
                <th>ID</th>
                <th>对战双方</th>
                <th>对战时间</th>
                <th>对战结果</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>用户1 vs 用户2</td>
                <td>2026-04-07 12:00</td>
                <td>用户1 胜利</td>
                <td>
                  <button className="btn btn-sm btn-primary">查看详情</button>
                </td>
              </tr>
              <tr>
                <td>2</td>
                <td>用户3 vs 用户4</td>
                <td>2026-04-07 11:30</td>
                <td>用户4 胜利</td>
                <td>
                  <button className="btn btn-sm btn-primary">查看详情</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // 渲染充值管理页面
  const renderRechargeManagement = () => (
    <div className="recharge-management">
      <h4 className="mb-4">充值管理</h4>
      
      <div className="card">
        <div className="card-body">
          <h5 className="card-title">充值记录</h5>
          <table className="table table-striped mt-3">
            <thead>
              <tr>
                <th>ID</th>
                <th>用户</th>
                <th>充值金额</th>
                <th>充值时间</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>用户1</td>
                <td>¥100</td>
                <td>2026-04-07 10:00</td>
                <td>已完成</td>
                <td>
                  <button className="btn btn-sm btn-primary">查看详情</button>
                </td>
              </tr>
              <tr>
                <td>2</td>
                <td>用户2</td>
                <td>¥50</td>
                <td>2026-04-07 09:30</td>
                <td>已完成</td>
                <td>
                  <button className="btn btn-sm btn-primary">查看详情</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // 渲染数据分析页面
  const renderAnalytics = () => {
    // 用户活跃度数据
    const userActivityData = {
      labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      datasets: [
        {
          label: '活跃用户数',
          data: [120, 190, 150, 200, 250, 300, 280],
          backgroundColor: 'rgba(54, 162, 235, 0.6)'
        }
      ]
    };

    // 单词学习统计数据
    const wordLearningData = {
      labels: ['基础词汇', '进阶词汇', '专业词汇', '常用短语', '习语表达'],
      datasets: [
        {
          label: '学习人数',
          data: [150, 120, 80, 100, 50],
          backgroundColor: 'rgba(255, 99, 132, 0.6)'
        }
      ]
    };

    // 学习趋势数据
    const learningTrendData = {
      labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
      datasets: [
        {
          label: '学习时长（小时）',
          data: [120, 190, 300, 500, 600, 750],
          borderColor: 'rgba(75, 192, 192, 1)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.1
        },
        {
          label: '学习单词数',
          data: [50, 120, 200, 350, 450, 600],
          borderColor: 'rgba(255, 159, 64, 1)',
          backgroundColor: 'rgba(255, 159, 64, 0.2)',
          tension: 0.1
        }
      ]
    };

    return (
      <div className="analytics">
        <h4 className="mb-4">数据分析</h4>
        
        <div className="row mb-4">
          <div className="col-md-6">
            <div className="card p-4">
              <div className="card-body">
                <h5 className="card-title">用户活跃度</h5>
                <div className="mt-4" style={{ height: '300px' }}>
                  <Bar data={userActivityData} />
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card p-4">
              <div className="card-body">
                <h5 className="card-title">单词学习统计</h5>
                <div className="mt-4" style={{ height: '300px' }}>
                  <Pie data={wordLearningData} />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card p-4">
          <div className="card-body">
            <h5 className="card-title">学习趋势</h5>
            <div className="mt-4" style={{ height: '400px' }}>
              <Line data={learningTrendData} />
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 渲染系统设置页面
  const renderSettings = () => (
    <div className="settings">
      <h4 className="mb-4">系统设置</h4>
      
      <div className="card">
        <div className="card-body">
          <h5 className="card-title">基本设置</h5>
          <form className="mt-3">
            <div className="form-group">
              <label htmlFor="siteName">网站名称</label>
              <input type="text" className="form-control" id="siteName" defaultValue="英语单词记录卡" />
            </div>
            <div className="form-group">
              <label htmlFor="siteDescription">网站描述</label>
              <input type="text" className="form-control" id="siteDescription" defaultValue="帮助用户学习英语单词的平台" />
            </div>
            <div className="form-group">
              <label htmlFor="adminEmail">管理员邮箱</label>
              <input type="email" className="form-control" id="adminEmail" defaultValue="admin@example.com" />
            </div>
            <button type="submit" className="btn btn-primary mt-3">保存设置</button>
          </form>
        </div>
      </div>
    </div>
  );

  // 渲染内容区域
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'users':
        return renderUserManagement();
      case 'words':
        return renderWordManagement();
      case 'battle':
        return renderBattleManagement();
      case 'recharge':
        return renderRechargeManagement();
      case 'analytics':
        return renderAnalytics();
      case 'settings':
        return renderSettings();
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="app">
      {/* 侧边栏 */}
      <div className="sidebar col-md-3">
        <div className="p-4">
          <h3 className="text-white mb-4">管理后台</h3>
          <ul className="nav flex-column">
            <li className="nav-item">
              <a 
                href="#" 
                className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('dashboard')}
              >
                仪表盘
              </a>
            </li>
            <li className="nav-item">
              <a 
                href="#" 
                className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
                onClick={() => setActiveTab('users')}
              >
                用户管理
              </a>
            </li>
            <li className="nav-item">
              <a 
                href="#" 
                className={`nav-link ${activeTab === 'words' ? 'active' : ''}`}
                onClick={() => setActiveTab('words')}
              >
                单词管理
              </a>
            </li>
            <li className="nav-item">
              <a 
                href="#" 
                className={`nav-link ${activeTab === 'battle' ? 'active' : ''}`}
                onClick={() => setActiveTab('battle')}
              >
                对战管理
              </a>
            </li>
            <li className="nav-item">
              <a 
                href="#" 
                className={`nav-link ${activeTab === 'recharge' ? 'active' : ''}`}
                onClick={() => setActiveTab('recharge')}
              >
                充值管理
              </a>
            </li>
            <li className="nav-item">
              <a 
                href="#" 
                className={`nav-link ${activeTab === 'analytics' ? 'active' : ''}`}
                onClick={() => setActiveTab('analytics')}
              >
                数据分析
              </a>
            </li>
            <li className="nav-item">
              <a 
                href="#" 
                className={`nav-link ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => setActiveTab('settings')}
              >
                系统设置
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* 顶部导航栏 */}
      <div className="top-nav">
        <div className="d-flex justify-content-end align-items-center p-3">
          <div className="dropdown">
            <button className="btn btn-secondary dropdown-toggle" type="button" id="userDropdown" data-bs-toggle="dropdown" aria-expanded="false">
              管理员
            </button>
            <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
              <li><a className="dropdown-item" href="#">退出登录</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="content-area">
        {renderContent()}
      </div>

      {/* 单词模态框 */}
      {showWordModal && (
        <div className="modal fade show" style={{ display: 'block' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingWordId ? '编辑单词' : '添加单词'}</h5>
                <button type="button" className="close" onClick={() => setShowWordModal(false)}>
                  <span aria-hidden="true">&times;</span>
                </button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleWordSubmit}>
                  <div className="form-group">
                    <label htmlFor="word">单词</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      id="word" 
                      name="word" 
                      value={wordForm.word} 
                      onChange={handleWordChange} 
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="meaning">含义</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      id="meaning" 
                      name="meaning" 
                      value={wordForm.meaning} 
                      onChange={handleWordChange} 
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="pronunciation">发音</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      id="pronunciation" 
                      name="pronunciation" 
                      value={wordForm.pronunciation} 
                      onChange={handleWordChange}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="example">例句</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      id="example" 
                      name="example" 
                      value={wordForm.example} 
                      onChange={handleWordChange}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="category">分类</label>
                    <select 
                      className="form-control" 
                      id="category" 
                      name="category" 
                      value={wordForm.category} 
                      onChange={handleWordChange}
                    >
                      <option value="基础词汇">基础词汇</option>
                      <option value="科技词汇">科技词汇</option>
                      <option value="商务词汇">商务词汇</option>
                      <option value="日常词汇">日常词汇</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="difficulty">难度</label>
                    <select 
                      className="form-control" 
                      id="difficulty" 
                      name="difficulty" 
                      value={wordForm.difficulty} 
                      onChange={handleWordChange}
                    >
                      <option value="初级">初级</option>
                      <option value="中级">中级</option>
                      <option value="高级">高级</option>
                    </select>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowWordModal(false)}>
                      取消
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? '提交中...' : '保存'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 用户模态框 */}
      {showUserModal && (
        <div className="modal fade show" style={{ display: 'block' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingUserId ? '编辑用户' : '添加用户'}</h5>
                <button type="button" className="close" onClick={() => setShowUserModal(false)}>
                  <span aria-hidden="true">&times;</span>
                </button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleUserSubmit}>
                  <div className="form-group">
                    <label htmlFor="username">用户名</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      id="username" 
                      name="username" 
                      value={userForm.username} 
                      onChange={handleUserChange} 
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="email">邮箱</label>
                    <input 
                      type="email" 
                      className="form-control" 
                      id="email" 
                      name="email" 
                      value={userForm.email} 
                      onChange={handleUserChange} 
                      required
                    />
                  </div>
                  {!editingUserId && (
                    <div className="form-group">
                      <label htmlFor="password">密码</label>
                      <input 
                        type="password" 
                        className="form-control" 
                        id="password" 
                        name="password" 
                        value={userForm.password} 
                        onChange={handleUserChange} 
                        required
                      />
                    </div>
                  )}
                  <div className="form-group">
                    <label htmlFor="role">角色</label>
                    <select 
                      className="form-control" 
                      id="role" 
                      name="role" 
                      value={userForm.role} 
                      onChange={handleUserChange}
                    >
                      <option value="user">普通用户</option>
                      <option value="admin">管理员</option>
                    </select>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowUserModal(false)}>
                      取消
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? '提交中...' : '保存'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 遮罩层 */}
      {(showWordModal || showUserModal) && (
        <div className="modal-backdrop fade show"></div>
      )}
    </div>
  );
}

export default App;