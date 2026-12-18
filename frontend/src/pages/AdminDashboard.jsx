import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { FaBriefcase, FaCertificate, FaClipboardList, FaComments, FaFileUpload, FaGlobe, FaHome, FaSyncAlt, FaTags, FaUsers } from 'react-icons/fa';
import { clearAllUserData, readUserFromLocal, saveUserToLocal } from '../domAuth/session';
import {
  deleteAdminApplication,
  deleteAdminCertificate,
  deleteAdminUser,
  createAdminInternshipOpportunity,
  getAdminInternshipOpportunities,
  updateAdminInternshipOpportunity,
  deleteAdminInternshipOpportunity,
  getAdminInternshipDomains,
  createAdminInternshipDomain,
  updateAdminInternshipDomain,
  deleteAdminInternshipDomain,
  getAdminSiteContent,
  updateAdminSiteContent,
  getAdminApplications,
  getAdminApplicationResumeUrl,
  getAdminCertificates,
  getAdminCertificatePreview,
  getAdminOverview,
  getAdminChats,
  getAdminChatMessages,
  sendAdminChatMessage,
  getAdminAccounts,
  getAdminProfile,
  getAdminWeeklyAssignments,
  getAdminAssignmentSubmissions,
  getAdminStudentAssignmentSubmissions,
  getAdminAssignmentSubmissionPdf,
  approveAdminAssignmentSubmission,
  getAssignmentFields,
  previewAssignmentSlot,
  createAdminWeeklyAssignment,
  deleteAdminWeeklyAssignmentGroup,
  issueAdminCertificate,
  registerAdminUser,
  updateAdminProfile,
  updateAdminPassword,
} from '../services/adminService';
import { logoutUser } from '../services/authService';
import { resolveApiAssetUrl } from '../services/apiClient';
import { siteContentFields } from '../content/siteContentFields';
import AssignmentInstructionsEditor, { InstructionsText } from '../components/AssignmentInstructionsEditor';

const getPasswordRules = (password) => [
  { label: 'At least 5 characters', valid: password.length >= 5 },
  { label: 'Starts with a capital letter (A–Z)', valid: /^[A-Z]/.test(password) },
  { label: 'Contains at least one number', valid: /\d/.test(password) },
  { label: 'Contains at least one special character', valid: /[^A-Za-z0-9\s]/.test(password) },
];

export default function AdminDashboard() {
  const { studentId } = useParams();
  const location = useLocation();
  const initialTab = studentId ? 'User Assignments' : location.state?.adminTab || 'Overview';
  const [admin, setAdmin] = useState(null);
  const [summary, setSummary] = useState({ totalUsers: 0, studentCount: 0, adminCount: 0 });
  const [users, setUsers] = useState([]);
  const [chatConversations, setChatConversations] = useState([]);
  const [selectedChatStudentId, setSelectedChatStudentId] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatDraft, setChatDraft] = useState('');
  const [chatError, setChatError] = useState('');
  const [loadingChats, setLoadingChats] = useState(false);
  const [loadingChatMessages, setLoadingChatMessages] = useState(false);
  const [sendingChatMessage, setSendingChatMessage] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState('');
  const [userDeleteError, setUserDeleteError] = useState('');
  const [userDeleteNotice, setUserDeleteNotice] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [applications, setApplications] = useState([]);
  const [expandedApplicationId, setExpandedApplicationId] = useState('');
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [applicationsError, setApplicationsError] = useState('');
  const [applicationsNotice, setApplicationsNotice] = useState('');
  const [applicationPage, setApplicationPage] = useState(1);
  const [applicationPagination, setApplicationPagination] = useState({ total: 0, totalPages: 0 });
  const [deletingApplicationId, setDeletingApplicationId] = useState('');
  const [applicationsRefresh, setApplicationsRefresh] = useState(0);
  const [certificateApplications, setCertificateApplications] = useState([]);
  const [weeklyAssignments, setWeeklyAssignments] = useState([]);
  const [assignmentStudents, setAssignmentStudents] = useState([]);
  const [assignmentStudentTotal, setAssignmentStudentTotal] = useState(0);
  const [selectedAssignmentStudent, setSelectedAssignmentStudent] = useState(null);
  const [studentAssignmentSubmissions, setStudentAssignmentSubmissions] = useState([]);
  const [loadingStudentAssignments, setLoadingStudentAssignments] = useState(false);
  const [studentAssignmentsError, setStudentAssignmentsError] = useState('');
  const [loadingAssignmentSubmissions, setLoadingAssignmentSubmissions] = useState(false);
  const [assignmentSubmissionsError, setAssignmentSubmissionsError] = useState('');
  const [downloadingSubmissionId, setDownloadingSubmissionId] = useState('');
  const [approvingSubmissionId, setApprovingSubmissionId] = useState('');
  const [previewPdfUrl, setPreviewPdfUrl] = useState('');
  const [previewPdfTitle, setPreviewPdfTitle] = useState('');
  const [previewPdfDownloadName, setPreviewPdfDownloadName] = useState('student-assignment.pdf');
  const [assignmentFields, setAssignmentFields] = useState([]);
  const [loadingAssignmentFields, setLoadingAssignmentFields] = useState(false);
  const [previewingAssignmentSlot, setPreviewingAssignmentSlot] = useState(false);
  const [assignmentSlotPreview, setAssignmentSlotPreview] = useState(null);
  const [loadingWeeklyAssignments, setLoadingWeeklyAssignments] = useState(false);
  const [deletingAssignmentGroup, setDeletingAssignmentGroup] = useState('');
  const [weeklyAssignmentError, setWeeklyAssignmentError] = useState('');
  const [weeklyAssignmentNotice, setWeeklyAssignmentNotice] = useState('');
  const [creatingWeeklyAssignment, setCreatingWeeklyAssignment] = useState(false);
  const [creatingInternshipOpportunity, setCreatingInternshipOpportunity] = useState(false);
  const [internshipCatalogItems, setInternshipCatalogItems] = useState([]);
  const [loadingInternshipCatalog, setLoadingInternshipCatalog] = useState(false);
  const [editingInternshipId, setEditingInternshipId] = useState('');
  const [deletingInternshipId, setDeletingInternshipId] = useState('');
  const [internshipOpportunityError, setInternshipOpportunityError] = useState('');
  const [internshipOpportunityNotice, setInternshipOpportunityNotice] = useState('');
  const [internshipOpportunityForm, setInternshipOpportunityForm] = useState({ logoUrl: '', logoFile: null, removeLogo: false, title: '', category: '', duration: '3 months', stipend: 'Unpaid', type: 'Remote', description: '', tags: '' });
  const [internshipDomains, setInternshipDomains] = useState([]);
  const [loadingInternshipDomains, setLoadingInternshipDomains] = useState(false);
  const [savingInternshipDomain, setSavingInternshipDomain] = useState(false);
  const [editingInternshipDomainId, setEditingInternshipDomainId] = useState('');
  const [deletingInternshipDomainId, setDeletingInternshipDomainId] = useState('');
  const [internshipDomainError, setInternshipDomainError] = useState('');
  const [internshipDomainNotice, setInternshipDomainNotice] = useState('');
  const [internshipDomainForm, setInternshipDomainForm] = useState({ name: '', icon: '✦' });
  const [websiteContent, setWebsiteContent] = useState(() => Object.fromEntries(siteContentFields.map((field) => [field.key, field.value])));
  const [loadingWebsiteContent, setLoadingWebsiteContent] = useState(false);
  const [savingWebsiteContent, setSavingWebsiteContent] = useState(false);
  const [websiteContentError, setWebsiteContentError] = useState('');
  const [websiteContentNotice, setWebsiteContentNotice] = useState('');
  const [weeklyAssignmentForm, setWeeklyAssignmentForm] = useState({ weekNumber: '1', field: '', startDate: '', endDate: '', title: '', description: '', dueAt: '' });
  const [certificatePage, setCertificatePage] = useState(1);
  const [certificatePagination, setCertificatePagination] = useState({ total: 0, totalPages: 0 });
  const [loadingCertificates, setLoadingCertificates] = useState(false);
  const [certificateError, setCertificateError] = useState('');
  const [certificateNotice, setCertificateNotice] = useState('');
  const [issuingCertificateId, setIssuingCertificateId] = useState('');
  const [previewingCertificateId, setPreviewingCertificateId] = useState('');
  const [deletingCertificateId, setDeletingCertificateId] = useState('');
  const [activeTab, setActiveTab] = useState(initialTab);
  const [activeSidebarItem, setActiveSidebarItem] = useState(initialTab === 'User Assignments' ? initialTab : 'Dashboard');
  const [tabRefreshKey, setTabRefreshKey] = useState(0);
  const [searchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => typeof window !== 'undefined' && window.innerWidth < 1024);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showAdminProfileSection, setShowAdminProfileSection] = useState(false);
  const [loadingAdminProfile, setLoadingAdminProfile] = useState(false);
  const [adminProfileError, setAdminProfileError] = useState('');
  const [adminProfileForm, setAdminProfileForm] = useState({ name: '', email: '', role: '' });
  const [savingAdminProfile, setSavingAdminProfile] = useState(false);
  const [adminProfileSuccess, setAdminProfileSuccess] = useState('');
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState({ current: false, new: false, confirm: false });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [newAdminForm, setNewAdminForm] = useState({ name: '', email: '', password: '' });
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [createAdminError, setCreateAdminError] = useState('');
  const [createAdminSuccess, setCreateAdminSuccess] = useState('');
  const [adminAccounts, setAdminAccounts] = useState([]);
  const [loadingAdminAccounts, setLoadingAdminAccounts] = useState(false);
  const [adminAccountsError, setAdminAccountsError] = useState('');
  const navigate = useNavigate();
  const selectedAssignmentStudentId = studentId || selectedAssignmentStudent?.id;

  useEffect(() => () => {
    if (previewPdfUrl) URL.revokeObjectURL(previewPdfUrl);
  }, [previewPdfUrl]);

  const leftNav = [
    'Dashboard',
    'Users',
    'Chats',
    'Internship Fields',
    'Internship Domains',
    'Certificates',
    'Assignments',
    'User Assignments',
    'Website Content',
  ];
  const leftNavIcons = {
    Dashboard: FaHome,
    Users: FaUsers,
    Chats: FaComments,
    'Internship Fields': FaBriefcase,
    'Internship Domains': FaTags,
    Certificates: FaCertificate,
    Assignments: FaClipboardList,
    'User Assignments': FaFileUpload,
    'Website Content': FaGlobe,
  };

  useEffect(() => {
    const collapseSidebarOnSmallScreens = () => {
      if (window.innerWidth < 1024) setIsSidebarCollapsed(true);
    };
    window.addEventListener('resize', collapseSidebarOnSmallScreens);
    return () => window.removeEventListener('resize', collapseSidebarOnSmallScreens);
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Admin | Nexus SDR';

    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    const syncAdminData = () => {
      const storedUser = readUserFromLocal();
      setAdmin(storedUser || null);
    };
    const openProfile = () => {
      void handleOpenAdminProfile();
    };

    syncAdminData();
    window.addEventListener('storage', syncAdminData);
    window.addEventListener('auth-change', syncAdminData);
    window.addEventListener('open-admin-profile', openProfile);

    const fetchDashboardData = async () => {
      setLoadingUsers(true);

      try {
        const profileResponse = await getAdminProfile();
        if (profileResponse?.admin) {
          const dbAdmin = profileResponse.admin;
          setAdmin(dbAdmin);
          saveUserToLocal(dbAdmin);
        }

        const response = await getAdminOverview();

        if (response?.summary) {
          setSummary(response.summary);
        }

        if (response?.users) {
          setUsers(response.users);
        }
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
        setSummary({ totalUsers: 0, studentCount: 0, adminCount: 0 });
        setUsers([]);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchDashboardData();

    return () => {
      window.removeEventListener('storage', syncAdminData);
      window.removeEventListener('auth-change', syncAdminData);
      window.removeEventListener('open-admin-profile', openProfile);
    };
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [searchQuery]);

  useEffect(() => {
    if (activeTab !== 'Overview' && activeTab !== 'Users' && !debouncedSearchQuery) return undefined;
    let cancelled = false;
    getAdminOverview(debouncedSearchQuery)
      .then((response) => {
        if (cancelled) return;
        setUsers(response?.users || []);
        if (response?.summary) setSummary(response.summary);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error('Failed to search dashboard users:', error);
          setUsers([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setSearchingUsers(false);
          setLoadingUsers(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, debouncedSearchQuery, tabRefreshKey]);

  useEffect(() => {
    if (activeTab !== 'Intern Messages' && !debouncedSearchQuery) return undefined;

    let cancelled = false;

    getAdminApplications(applicationPage, 25, debouncedSearchQuery)
      .then((response) => {
        if (cancelled) return;
        setApplications(response?.applications || []);
        setApplicationPagination(response?.pagination || { total: 0, totalPages: 0 });
      })
      .catch((error) => {
        if (cancelled) return;
        setApplications([]);
        setApplicationsError(error?.response?.data?.message || 'Could not load internship applications.');
      })
      .finally(() => {
        if (!cancelled) setLoadingApplications(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, applicationPage, applicationsRefresh, debouncedSearchQuery]);

  useEffect(() => {
    if (activeTab !== 'Chats') return undefined;
    let cancelled = false;
    const loadChats = async () => {
      try {
        const response = await getAdminChats();
        if (cancelled) return;
        const conversations = response?.conversations || [];
        setChatConversations(conversations);
        setSelectedChatStudentId((current) => conversations.some((chat) => chat.studentId === current)
          ? current
          : conversations[0]?.studentId || '');
        setChatError('');
      } catch (error) {
        if (!cancelled) setChatError(error?.response?.data?.message || 'Could not load chats.');
      } finally {
        if (!cancelled) setLoadingChats(false);
      }
    };
    setLoadingChats(true);
    void loadChats();
    const timer = window.setInterval(loadChats, 10000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [activeTab, tabRefreshKey]);

  useEffect(() => {
    if (activeTab !== 'Chats' || !selectedChatStudentId) {
      setChatMessages([]);
      return undefined;
    }
    let cancelled = false;
    const loadMessages = async () => {
      try {
        const response = await getAdminChatMessages(selectedChatStudentId);
        if (!cancelled) {
          setChatMessages(response?.messages || []);
          setChatError('');
        }
      } catch (error) {
        if (!cancelled) setChatError(error?.response?.data?.message || 'Could not load this conversation.');
      } finally {
        if (!cancelled) setLoadingChatMessages(false);
      }
    };
    setLoadingChatMessages(true);
    void loadMessages();
    const timer = window.setInterval(loadMessages, 5000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [activeTab, selectedChatStudentId]);

  const handleAdminChatSend = async (event) => {
    event.preventDefault();
    const message = chatDraft.trim();
    if (!message || !selectedChatStudentId || sendingChatMessage) return;
    setSendingChatMessage(true);
    setChatError('');
    try {
      const response = await sendAdminChatMessage(selectedChatStudentId, message);
      setChatMessages((current) => [...current, response.message]);
      setChatDraft('');
      setTabRefreshKey((current) => current + 1);
    } catch (error) {
      setChatError(error?.response?.data?.message || 'Could not send your reply.');
    } finally {
      setSendingChatMessage(false);
    }
  };

  useEffect(() => {
    if (activeTab !== 'Certificates') return undefined;

    let cancelled = false;
    getAdminCertificates(certificatePage)
      .then((response) => {
        if (cancelled) return;
        setCertificateApplications(response?.records || []);
        setCertificatePagination(response?.pagination || { total: 0, totalPages: 0 });
      })
      .catch((error) => {
        if (cancelled) return;
        setCertificateApplications([]);
        setCertificateError(error?.response?.data?.message || 'Could not load certificate records.');
      })
      .finally(() => {
        if (!cancelled) setLoadingCertificates(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, certificatePage, tabRefreshKey]);

  useEffect(() => {
    if (activeTab !== 'Assignments') return undefined;
    let cancelled = false;
    Promise.all([getAdminWeeklyAssignments(), getAssignmentFields()])
      .then(([assignmentResponse, fieldResponse]) => {
        if (cancelled) return;
        setWeeklyAssignments(assignmentResponse?.assignments || []);
        const fields = fieldResponse?.fields || [];
        setAssignmentFields(fields);
        setWeeklyAssignmentForm((current) => ({ ...current, field: current.field || fields[0]?.slug || '' }));
      })
      .catch((error) => { if (!cancelled) setWeeklyAssignmentError(error?.response?.data?.message || 'Could not load weekly assignments.'); })
      .finally(() => {
        if (cancelled) return;
        setLoadingWeeklyAssignments(false);
        setLoadingAssignmentFields(false);
      });
    return () => { cancelled = true; };
  }, [activeTab, tabRefreshKey]);

  useEffect(() => {
    if (activeTab !== 'User Assignments') return undefined;
    let cancelled = false;
    setLoadingAssignmentSubmissions(true);
    setAssignmentSubmissionsError('');
    getAdminAssignmentSubmissions()
      .then((response) => {
        if (cancelled) return;
        setAssignmentStudents(response?.students || []);
        setAssignmentStudentTotal(response?.total || 0);
      })
      .catch((error) => {
        if (!cancelled) setAssignmentSubmissionsError(error?.response?.data?.message || 'Could not load student assignment submissions.');
      })
      .finally(() => { if (!cancelled) setLoadingAssignmentSubmissions(false); });
    return () => { cancelled = true; };
  }, [activeTab, tabRefreshKey]);

  useEffect(() => {
    if (activeTab !== 'User Assignments' || !selectedAssignmentStudentId) return undefined;
    let cancelled = false;
    setLoadingStudentAssignments(true);
    setStudentAssignmentsError('');
    getAdminStudentAssignmentSubmissions(selectedAssignmentStudentId)
      .then((response) => {
        if (cancelled) return;
        setStudentAssignmentSubmissions(response?.submissions || []);
        setSelectedAssignmentStudent((current) => ({
          ...current,
          ...(response?.student || {}),
          assignmentCount: response?.total || 0,
        }));
      })
      .catch((error) => {
        if (!cancelled) setStudentAssignmentsError(error?.response?.data?.message || 'Could not load this student’s assignments.');
      })
      .finally(() => { if (!cancelled) setLoadingStudentAssignments(false); });
    return () => { cancelled = true; };
  }, [activeTab, selectedAssignmentStudentId, tabRefreshKey]);

  useEffect(() => {
    if (activeTab !== 'Website Content') return undefined;
    let cancelled = false;
    setLoadingWebsiteContent(true);
    getAdminSiteContent()
      .then((response) => {
        if (cancelled) return;
        const stored = response?.content || {};
        setWebsiteContent(Object.fromEntries(siteContentFields.map((field) => [field.key, stored[field.key] ?? field.value])));
      })
      .catch((error) => {
        if (!cancelled) setWebsiteContentError(error?.response?.data?.message || 'Could not load website text.');
      })
      .finally(() => { if (!cancelled) setLoadingWebsiteContent(false); });
    return () => { cancelled = true; };
  }, [activeTab, tabRefreshKey]);

  useEffect(() => {
    if (activeTab !== 'Internship Fields') return undefined;
    let cancelled = false;
    setLoadingInternshipCatalog(true);
    getAdminInternshipOpportunities()
      .then((response) => { if (!cancelled) setInternshipCatalogItems(response?.opportunities || []); })
      .catch((error) => { if (!cancelled) setInternshipOpportunityError(error?.response?.data?.message || 'Could not load internship fields.'); })
      .finally(() => { if (!cancelled) setLoadingInternshipCatalog(false); });
    return () => { cancelled = true; };
  }, [activeTab, tabRefreshKey]);

  useEffect(() => {
    if (activeTab !== 'Internship Domains') return undefined;
    let cancelled = false;
    setLoadingInternshipDomains(true);
    getAdminInternshipDomains()
      .then((response) => { if (!cancelled) setInternshipDomains(response?.domains || []); })
      .catch((error) => { if (!cancelled) setInternshipDomainError(error?.response?.data?.message || 'Could not load internship domains.'); })
      .finally(() => { if (!cancelled) setLoadingInternshipDomains(false); });
    return () => { cancelled = true; };
  }, [activeTab, tabRefreshKey]);

  useEffect(() => {
    const { field, startDate, endDate, weekNumber } = weeklyAssignmentForm;
    if (activeTab !== 'Assignments' || !field || !startDate || !endDate) {
      setAssignmentSlotPreview(null);
      return undefined;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setPreviewingAssignmentSlot(true);
      setWeeklyAssignmentError('');
      try {
        const preview = await previewAssignmentSlot({ field, startDate, endDate, weekNumber: Number(weekNumber) });
        if (!cancelled) setAssignmentSlotPreview(preview);
      } catch (error) {
        if (!cancelled) {
          setAssignmentSlotPreview(null);
          setWeeklyAssignmentError(error?.response?.data?.message || 'Could not preview this application date slot.');
        }
      } finally {
        if (!cancelled) setPreviewingAssignmentSlot(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeTab, weeklyAssignmentForm.field, weeklyAssignmentForm.startDate, weeklyAssignmentForm.endDate, weeklyAssignmentForm.weekNumber]);

  const refreshApplications = () => {
    setLoadingApplications(true);
    setApplicationsError('');
    setApplicationsRefresh((current) => current + 1);
  };

  const refreshActiveTab = () => {
    if (showAdminProfileSection) {
      void handleOpenAdminProfile();
      return;
    }

    switch (activeTab) {
      case 'Overview':
      case 'Users':
        setLoadingUsers(true);
        setSearchingUsers(true);
        break;
      case 'Chats':
        setLoadingChats(true);
        setChatError('');
        break;
      case 'Certificates':
        setLoadingCertificates(true);
        setCertificateError('');
        setCertificateNotice('');
        break;
      case 'Assignments':
        setLoadingWeeklyAssignments(true);
        setLoadingAssignmentFields(true);
        setWeeklyAssignmentError('');
        break;
      case 'User Assignments':
        setLoadingAssignmentSubmissions(true);
        setAssignmentSubmissionsError('');
        if (selectedAssignmentStudentId) {
          setLoadingStudentAssignments(true);
          setStudentAssignmentsError('');
        }
        break;
      case 'Website Content':
        setLoadingWebsiteContent(true);
        setWebsiteContentError('');
        setWebsiteContentNotice('');
        break;
      case 'Internship Fields':
        setLoadingInternshipCatalog(true);
        setInternshipOpportunityError('');
        setInternshipOpportunityNotice('');
        break;
      case 'Internship Domains':
        setLoadingInternshipDomains(true);
        setInternshipDomainError('');
        setInternshipDomainNotice('');
        break;
      default:
        break;
    }

    setTabRefreshKey((current) => current + 1);
  };

  const isActiveTabRefreshing = showAdminProfileSection
    ? loadingAdminProfile
    : activeTab === 'Overview' || activeTab === 'Users'
      ? loadingUsers || searchingUsers
      : activeTab === 'Chats'
        ? loadingChats || loadingChatMessages
      : activeTab === 'Certificates'
          ? loadingCertificates
          : activeTab === 'Assignments'
            ? loadingWeeklyAssignments || loadingAssignmentFields
            : activeTab === 'User Assignments'
              ? loadingAssignmentSubmissions || loadingStudentAssignments
              : activeTab === 'Website Content'
                ? loadingWebsiteContent
                : activeTab === 'Internship Fields'
                  ? loadingInternshipCatalog
                  : activeTab === 'Internship Domains'
                    ? loadingInternshipDomains
                    : false;

  const changeApplicationPage = (page) => {
    setLoadingApplications(true);
    setApplicationsError('');
    setApplicationPage(page);
  };

  const handleDeleteUser = async (user) => {
    const confirmed = window.confirm(`Delete ${user.name}'s account and all associated applications, certificates, and assignment uploads? This cannot be undone.`);
    if (!confirmed) return;
    setDeletingUserId(user.id);
    setUserDeleteError('');
    setUserDeleteNotice('');
    setCertificateError('');
    setCertificateNotice('');
    try {
      const response = await deleteAdminUser(user.id);
      setUsers((current) => current.filter((item) => item.id !== user.id));
      setApplications((current) => current.filter((item) => item.applicantId !== user.id));
      setCertificateApplications((current) => current.filter((item) => item.studentId !== user.id));
      setSummary((current) => ({
        ...current,
        totalUsers: Math.max(0, current.totalUsers - 1),
        studentCount: Math.max(0, current.studentCount - 1),
      }));
      setApplicationPagination((current) => ({ ...current, total: Math.max(0, current.total - (response.deletedApplications || 0)) }));
      setCertificatePagination((current) => ({ ...current, total: Math.max(0, current.total - (response.deletedApplications || 0)) }));
      setUserDeleteNotice(response.message || 'Student account and related data deleted.');
      setCertificateNotice(response.message || 'Student account and related data deleted.');
    } catch (error) {
      const message = error?.response?.data?.message || 'Could not delete this student account.';
      setUserDeleteError(message);
      setCertificateError(message);
    } finally {
      setDeletingUserId('');
    }
  };

  const handleDeleteCertificate = async (application) => {
    const confirmed = window.confirm(`Delete the issued certificate for ${application.name}'s ${application.internshipTitle} internship?`);
    if (!confirmed) return;
    setDeletingCertificateId(application.id);
    setCertificateError('');
    setCertificateNotice('');
    try {
      const response = await deleteAdminCertificate(application.id);
      setCertificateApplications((current) => current.map((item) => (
        item.id === application.id ? { ...item, certificateIssuedAt: null } : item
      )));
      setCertificateNotice(response.message || 'Certificate deleted successfully.');
    } catch (error) {
      setCertificateError(error?.response?.data?.message || 'Could not delete this certificate.');
    } finally {
      setDeletingCertificateId('');
    }
  };

  const handleDeleteApplication = async (application) => {
    const confirmed = window.confirm(`Delete ${application.name}'s application for ${application.internshipTitle}?`);
    if (!confirmed) return;

    setDeletingApplicationId(application.id);
    setApplicationsError('');
    setApplicationsNotice('');
    try {
      const response = await deleteAdminApplication(application.id);
      setApplications((current) => current.filter((item) => item.id !== application.id));
      setApplicationPagination((current) => ({ ...current, total: Math.max(0, current.total - 1) }));
      setApplicationsNotice(response?.resumeCleanupPending
        ? 'Application deleted. Resume file cleanup needs administrator attention.'
        : 'Application deleted successfully.');
      setLoadingApplications(true);

      if (applications.length === 1 && applicationPage > 1) {
        setApplicationPage((current) => current - 1);
      } else {
        setApplicationsRefresh((current) => current + 1);
      }
    } catch (error) {
      setApplicationsError(error?.response?.data?.message || 'Could not delete this application.');
    } finally {
      setDeletingApplicationId('');
    }
  };

  const handleWeeklyAssignmentSubmit = async (event) => {
    event.preventDefault();
    setWeeklyAssignmentError('');
    setWeeklyAssignmentNotice('');
    if (!assignmentSlotPreview) {
      setWeeklyAssignmentError('Wait for the application date slot preview before sending the assignment.');
      return;
    }
    if (!assignmentSlotPreview.eligibleCount) {
      setWeeklyAssignmentError('There are no eligible interns in this slot to receive the assignment.');
      return;
    }
    setCreatingWeeklyAssignment(true);
    try {
      const response = await createAdminWeeklyAssignment({
        ...weeklyAssignmentForm,
        weekNumber: Number(weeklyAssignmentForm.weekNumber),
        dueAt: weeklyAssignmentForm.dueAt || null,
      });
      setWeeklyAssignments((current) => [...current, response.assignment].sort((a, b) => a.weekNumber - b.weekNumber));
      setWeeklyAssignmentForm((current) => ({ ...current, title: '', description: '', dueAt: '' }));
      setAssignmentSlotPreview(null);
      setWeeklyAssignmentNotice(response.message || 'Weekly assignment sent to eligible interns.');
    } catch (error) {
      setWeeklyAssignmentError(error?.response?.data?.message || 'Could not send this weekly assignment.');
    } finally {
      setCreatingWeeklyAssignment(false);
    }
  };

  const handleDeleteAssignmentGroup = async (week, fieldKey, fieldTitle, count) => {
    const confirmed = window.confirm(`Delete all ${count} ${fieldTitle} assignment${count === 1 ? '' : 's'} for Week ${week}? Students will no longer see these assignments. Existing uploaded submissions will remain.`);
    if (!confirmed) return;
    const groupKey = `${fieldKey}-${week}`;
    setDeletingAssignmentGroup(groupKey);
    setWeeklyAssignmentError('');
    setWeeklyAssignmentNotice('');
    try {
      const response = await deleteAdminWeeklyAssignmentGroup(week, fieldKey);
      setWeeklyAssignments((current) => current.filter((assignment) => (
        String(assignment.weekNumber) !== String(week)
        || (assignment.field || '__all__') !== fieldKey
      )));
      setWeeklyAssignmentNotice(response.message || `Week ${week} assignments deleted.`);
    } catch (error) {
      setWeeklyAssignmentError(error?.response?.data?.message || 'Could not delete these weekly assignments.');
    } finally {
      setDeletingAssignmentGroup('');
    }
  };

  const handleSelectAssignmentStudent = (student) => {
    setSelectedAssignmentStudent(student);
    setStudentAssignmentSubmissions([]);
    setStudentAssignmentsError('');
    setLoadingStudentAssignments(true);
    navigate(`/admin-dashboard/user-assignments/${encodeURIComponent(student.id)}`);
  };

  const handleAssignmentSubmissionDownload = async (submission) => {
    setDownloadingSubmissionId(submission.id);
    setStudentAssignmentsError('');
    try {
      const pdf = await getAdminAssignmentSubmissionPdf(submission.id);
      const nextUrl = URL.createObjectURL(pdf);
      setPreviewPdfUrl((currentUrl) => {
        if (currentUrl) URL.revokeObjectURL(currentUrl);
        return nextUrl;
      });
      setPreviewPdfTitle(submission.assignmentTitle || submission.filename || 'Student assignment');
      setPreviewPdfDownloadName('student-assignment.pdf');
    } catch (error) {
      setStudentAssignmentsError(error?.response?.data?.message || 'Could not open this assignment PDF.');
    } finally {
      setDownloadingSubmissionId('');
    }
  };

  const handleApproveAssignmentSubmission = async (submission) => {
    setApprovingSubmissionId(submission.id);
    setStudentAssignmentsError('');
    try {
      const response = await approveAdminAssignmentSubmission(submission.id);
      const approvedSubmission = response?.submission;
      setStudentAssignmentSubmissions((current) => current.map((item) => (
        item.id === submission.id
          ? { ...item, approvalStatus: approvedSubmission?.approvalStatus || 'approved', approvedAt: approvedSubmission?.approvedAt || new Date().toISOString() }
          : item
      )));
    } catch (error) {
      setStudentAssignmentsError(error?.response?.data?.message || 'Could not approve this assignment.');
    } finally {
      setApprovingSubmissionId('');
    }
  };

  const handleCreateInternshipOpportunity = async (event) => {
    event.preventDefault();
    setInternshipOpportunityError('');
    setInternshipOpportunityNotice('');
    setCreatingInternshipOpportunity(true);
    try {
      const opportunityData = {
        ...internshipOpportunityForm,
        tags: internshipOpportunityForm.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      };
      const response = editingInternshipId
        ? await updateAdminInternshipOpportunity(editingInternshipId, opportunityData)
        : await createAdminInternshipOpportunity(opportunityData);
      setInternshipCatalogItems((current) => editingInternshipId
        ? current.map((item) => item.id === editingInternshipId ? response.opportunity : item)
        : [response.opportunity, ...current]);
      setInternshipOpportunityNotice(`${response.opportunity.title} is saved and visible in Explore Internships.`);
      setEditingInternshipId('');
      setInternshipOpportunityForm({ logoUrl: '', logoFile: null, removeLogo: false, title: '', category: '', duration: '3 months', stipend: 'Unpaid', type: 'Remote', description: '', tags: '' });
    } catch (error) {
      setInternshipOpportunityError(error?.response?.data?.message || 'Could not save the internship field.');
    } finally {
      setCreatingInternshipOpportunity(false);
    }
  };

  const handleEditInternship = (opportunity) => {
    setEditingInternshipId(opportunity.id);
    setInternshipOpportunityError('');
    setInternshipOpportunityNotice('');
    setInternshipOpportunityForm({
      logoUrl: opportunity.logoUrl || '',
      logoFile: null,
      removeLogo: false,
      title: opportunity.title,
      category: opportunity.category,
      duration: opportunity.duration,
      stipend: opportunity.stipend,
      type: opportunity.type,
      description: opportunity.description,
      tags: (opportunity.tags || []).join(', '),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteInternship = async (opportunity) => {
    if (!window.confirm(`Remove ${opportunity.title} from the public internship list? Submitted applications will remain in Intern Messages.`)) return;
    setDeletingInternshipId(opportunity.id);
    setInternshipOpportunityError('');
    setInternshipOpportunityNotice('');
    try {
      const response = await deleteAdminInternshipOpportunity(opportunity.id);
      setInternshipCatalogItems((current) => current.filter((item) => item.id !== opportunity.id));
      if (editingInternshipId === opportunity.id) {
        setEditingInternshipId('');
        setInternshipOpportunityForm({ logoUrl: '', logoFile: null, removeLogo: false, title: '', category: '', duration: '3 months', stipend: 'Unpaid', type: 'Remote', description: '', tags: '' });
      }
      setInternshipOpportunityNotice(response.message || 'Internship removed from the public list.');
    } catch (error) {
      setInternshipOpportunityError(error?.response?.data?.message || 'Could not delete the internship field.');
    } finally {
      setDeletingInternshipId('');
    }
  };

  const handleSaveInternshipDomain = async (event) => {
    event.preventDefault();
    setInternshipDomainError('');
    setInternshipDomainNotice('');
    setSavingInternshipDomain(true);
    try {
      const response = editingInternshipDomainId
        ? await updateAdminInternshipDomain(editingInternshipDomainId, internshipDomainForm)
        : await createAdminInternshipDomain(internshipDomainForm);
      setInternshipDomains((current) => editingInternshipDomainId
        ? current.map((domain) => domain.id === editingInternshipDomainId ? response.domain : domain).sort((a, b) => a.name.localeCompare(b.name))
        : [...current, response.domain].sort((a, b) => a.name.localeCompare(b.name)));
      setInternshipDomainNotice(`${response.domain.name} saved to Explore Internships.`);
      setEditingInternshipDomainId('');
      setInternshipDomainForm({ name: '', icon: '✦' });
    } catch (error) {
      setInternshipDomainError(error?.response?.data?.message || 'Could not save this internship domain.');
    } finally {
      setSavingInternshipDomain(false);
    }
  };

  const handleDeleteInternshipDomain = async (domain) => {
    if (!window.confirm(`Remove ${domain.name} from the Explore Internships cards? Internship listings and applications will remain in the database.`)) return;
    setDeletingInternshipDomainId(domain.id);
    setInternshipDomainError('');
    setInternshipDomainNotice('');
    try {
      const response = await deleteAdminInternshipDomain(domain.id);
      setInternshipDomains((current) => current.filter((item) => item.id !== domain.id));
      if (editingInternshipDomainId === domain.id) {
        setEditingInternshipDomainId('');
        setInternshipDomainForm({ name: '', icon: '✦' });
      }
      setInternshipDomainNotice(response.message || 'Internship domain removed.');
    } catch (error) {
      setInternshipDomainError(error?.response?.data?.message || 'Could not delete this internship domain.');
    } finally {
      setDeletingInternshipDomainId('');
    }
  };

  const handleWebsiteContentSave = async (event) => {
    event.preventDefault();
    setWebsiteContentError('');
    setWebsiteContentNotice('');
    setSavingWebsiteContent(true);
    try {
      const response = await updateAdminSiteContent(websiteContent);
      const savedContent = response?.content || websiteContent;
      setWebsiteContent(savedContent);
      window.dispatchEvent(new CustomEvent('site-content-updated', { detail: savedContent }));
      setWebsiteContentNotice('Website text saved. Public pages now use the updated content.');
    } catch (error) {
      setWebsiteContentError(error?.response?.data?.message || 'Could not save website text.');
    } finally {
      setSavingWebsiteContent(false);
    }
  };

  const handleIssueCertificate = async (application) => {
    setIssuingCertificateId(application.id);
    setCertificateError('');
    setCertificateNotice('');
    try {
      const response = await issueAdminCertificate(application.id);
      setCertificateApplications((current) => current.map((item) => (
        item.id === application.id
          ? { ...item, certificateIssuedAt: response.certificateIssuedAt }
          : item
      )));
      setCertificateNotice(response?.message || 'Certificate issued successfully.');
    } catch (error) {
      setCertificateError(error?.response?.data?.message || 'Could not issue certificate.');
    } finally {
      setIssuingCertificateId('');
    }
  };

  const handleCertificatePreview = async (application) => {
    setPreviewingCertificateId(application.id);
    setCertificateError('');
    try {
      const pdf = await getAdminCertificatePreview(application.id);
      const nextUrl = URL.createObjectURL(pdf);
      setPreviewPdfUrl((currentUrl) => {
        if (currentUrl) URL.revokeObjectURL(currentUrl);
        return nextUrl;
      });
      setPreviewPdfTitle(`${application.name} - ${application.internshipTitle} certificate`);
      setPreviewPdfDownloadName(`Nexus-SDR-Certificate-${application.id}.pdf`);
    } catch (error) {
      setCertificateError(error?.response?.data?.message || 'Could not preview this certificate.');
    } finally {
      setPreviewingCertificateId('');
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser('admin');
    } catch {
      // Clear the local session even if the API is unavailable.
    } finally {
      clearAllUserData();
      setShowProfileMenu(false);
      window.dispatchEvent(new Event('storage'));
      navigate('/');
    }
  };

  async function handleOpenAdminProfile() {
    setShowAdminProfileSection(true);
    setShowProfileMenu(false);
    setActiveTab('Overview');
    setActiveSidebarItem('Dashboard');
    setLoadingAdminProfile(true);
    setLoadingAdminAccounts(true);
    setAdminProfileError('');
    setAdminProfileSuccess('');
    setAdminAccountsError('');

    try {
      const [profileResult, accountsResult] = await Promise.allSettled([getAdminProfile(), getAdminAccounts()]);
      if (accountsResult.status === 'fulfilled') {
        setAdminAccounts(accountsResult.value?.admins || []);
      } else {
        setAdminAccountsError(accountsResult.reason?.response?.data?.message || 'Could not load admin accounts.');
      }

      if (profileResult.status === 'rejected') throw profileResult.reason;
      const response = profileResult.value;
      if (response?.admin) {
        setAdmin(response.admin);
        setAdminProfileForm({
          name: response.admin.name || '',
          email: response.admin.email || '',
          role: response.admin.role || 'admin',
        });
        saveUserToLocal(response.admin);
        window.dispatchEvent(new Event('auth-change'));
      }
    } catch (error) {
      setAdminProfileError(error?.response?.data?.message || 'Could not load admin profile.');
    } finally {
      setLoadingAdminProfile(false);
      setLoadingAdminAccounts(false);
    }
  }

  const handleAdminProfileUpdate = async (event) => {
    event.preventDefault();
    setAdminProfileError('');
    setAdminProfileSuccess('');
    setSavingAdminProfile(true);

    try {
      const response = await updateAdminProfile({ name: adminProfileForm.name });
      if (response?.admin) {
        setAdmin(response.admin);
        setAdminProfileForm((current) => ({ ...current, name: response.admin.name }));
        saveUserToLocal(response.admin);
        window.dispatchEvent(new Event('auth-change'));
      }
      setAdminProfileSuccess(response?.message || 'Profile updated successfully.');
    } catch (error) {
      setAdminProfileError(error?.response?.data?.message || 'Could not update admin profile.');
    } finally {
      setSavingAdminProfile(false);
    }
  };

  const handleCreateAdmin = async (event) => {
    event.preventDefault();
    setCreateAdminError('');
    setCreateAdminSuccess('');

    const failedAdminPasswordRule = getPasswordRules(newAdminForm.password).find((rule) => !rule.valid);
    if (failedAdminPasswordRule) {
      setCreateAdminError(`Password requirement not met: ${failedAdminPasswordRule.label}.`);
      return;
    }

    setCreatingAdmin(true);
    try {
      const response = await registerAdminUser(newAdminForm);
      setCreateAdminSuccess(response?.message || 'New admin created successfully.');
      setNewAdminForm({ name: '', email: '', password: '' });
      setSummary((current) => ({ ...current, adminCount: current.adminCount + 1 }));
      if (response?.admin) {
        setAdminAccounts((current) => [response.admin, ...current]);
      }
    } catch (error) {
      setCreateAdminError(error?.response?.data?.message || 'Could not create the admin account.');
    } finally {
      setCreatingAdmin(false);
    }
  };

  const currentAdmin = admin || readUserFromLocal();
  const profileName = currentAdmin?.name || 'Admin User';
  const profileEmail = currentAdmin?.email || 'admin@example.com';
  const profileRole = currentAdmin?.role === 'admin' ? 'Project Manager' : 'Admin';

  const renderOverview = () => (
    <>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        </div>
        {/* <div className="flex items-center gap-3">
        
        </div> */}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-[20px] bg-gradient-to-r from-amber-400 to-orange-500 p-5 text-slate-950 shadow-sm shadow-orange-500/20">
          <div className="flex items-center justify-between">
            <p className="text-xl font-semibold">Total Users</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/50 text-xl font-bold">↗</div>
          </div>
          <div className="mt-6 text-4xl font-bold">{summary.totalUsers || 0}</div>
          <div className="mt-2 text-sm font-medium text-slate-900/80">Users registered in DB</div>
        </div>

        <div className="rounded-[20px] bg-gradient-to-r from-sky-500 to-cyan-500 p-5 text-white shadow-sm shadow-cyan-500/20">
          <div className="flex items-center justify-between">
            <p className="text-xl font-semibold">Active Users</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20 text-xl font-bold">🛒</div>
          </div>
          <div className="mt-6 text-4xl font-bold">{summary.studentCount || 0}</div>
          <div className="mt-2 text-sm font-medium text-cyan-50">Users currently active</div>
        </div>

        <div className="rounded-[20px] bg-gradient-to-r from-emerald-500 to-teal-500 p-5 text-white shadow-sm shadow-emerald-500/20">
          <div className="flex items-center justify-between">
            <p className="text-xl font-semibold">Admins</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20 text-xl">💎</div>
          </div>
          <div className="mt-6 text-4xl font-bold">{summary.adminCount || 0}</div>
          <div className="mt-2 text-sm font-medium text-emerald-50">Admin accounts in DB</div>
        </div>
      </div>

    </>
  );

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setPasswordError('Please fill all password fields.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }

    const failedPasswordRule = getPasswordRules(passwordForm.newPassword).find((rule) => !rule.valid);
    if (failedPasswordRule) {
      setPasswordError(`Password requirement not met: ${failedPasswordRule.label}.`);
      return;
    }

    setUpdatingPassword(true);

    try {
      const response = await updateAdminPassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      if (response?.success) {
        setPasswordSuccess('Password updated successfully.');
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (error) {
      const message = error?.response?.data?.message || 'Failed to update password.';
      setPasswordError(message);
    } finally {
      setUpdatingPassword(false);
    }
  };

  const renderAdminProfileSection = () => (
    <div className="rounded-[20px] bg-slate-900/80 p-6 shadow-sm ring-1 ring-cyan-500/10 text-slate-100">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-cyan-300">Profile</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-50">Admin Information</h2>
        </div>
        <button
          type="button"
          onClick={() => setShowAdminProfileSection(false)}
          className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
        >
          Back to Dashboard
        </button>
      </div>

      {loadingAdminProfile && <p className="mb-5 text-sm text-cyan-200">Loading profile from database...</p>}
      {adminProfileError && <p role="alert" className="mb-5 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-200">{adminProfileError}</p>}

      <div className="grid gap-6 md:grid-cols-[180px_minmax(0,640px)] md:justify-center">
        <div className="flex items-center justify-center">
          <div className="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 via-sky-500 to-violet-500 text-4xl font-bold text-slate-950 shadow-lg shadow-cyan-500/20">
            {profileName.charAt(0).toUpperCase()}
          </div>
        </div>

        <div className="min-w-0">
          <form onSubmit={handleAdminProfileUpdate} className="grid gap-4 rounded-2xl border border-white/10 bg-slate-800/60 p-5 md:grid-cols-2">
            <div>
              <label htmlFor="admin-profile-name" className="mb-2 block text-sm text-slate-300">Admin name</label>
              <input
                id="admin-profile-name"
                type="text"
                value={adminProfileForm.name}
                onChange={(event) => setAdminProfileForm((current) => ({ ...current, name: event.target.value }))}
                required
                maxLength={100}
                disabled={loadingAdminProfile || savingAdminProfile}
                className="w-full rounded-xl border border-cyan-500/20 bg-slate-900/80 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400 disabled:opacity-60"
                placeholder={loadingAdminProfile ? 'Loading from database...' : 'Admin name'}
              />
            </div>
            <div>
              <label htmlFor="admin-profile-email" className="mb-2 block text-sm text-slate-300">Email</label>
              <input
                id="admin-profile-email"
                type="email"
                value={adminProfileForm.email}
                readOnly
                className="w-full rounded-xl border border-cyan-500/10 bg-slate-900/50 px-3 py-2.5 text-cyan-100 outline-none"
              />
            </div>
            <div>
              <label htmlFor="admin-profile-role" className="mb-2 block text-sm text-slate-300">Role</label>
              <input
                id="admin-profile-role"
                type="text"
                value={adminProfileForm.role}
                readOnly
                className="w-full rounded-xl border border-cyan-500/10 bg-slate-900/50 px-3 py-2.5 capitalize text-violet-200 outline-none"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={loadingAdminProfile || savingAdminProfile || !adminProfileForm.name.trim()}
                className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingAdminProfile ? 'Saving profile...' : 'Update Profile'}
              </button>
            </div>
            {adminProfileSuccess && <p role="status" className="text-sm text-emerald-300 md:col-span-2">{adminProfileSuccess}</p>}
          </form>
        </div>
      </div>

      <section className="mx-auto mt-8 max-w-5xl rounded-2xl border border-cyan-500/10 bg-slate-800/40 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-white">Admin Accounts</h3>
            <p className="mt-1 text-sm text-slate-400">All administrator accounts registered in the database.</p>
          </div>
          <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200">{adminAccounts.length} admins</span>
        </div>
        {adminAccountsError && <p role="alert" className="mb-3 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-200">{adminAccountsError}</p>}
        {loadingAdminAccounts ? (
          <p className="rounded-xl bg-slate-950/50 px-4 py-5 text-sm text-slate-300">Loading admin accounts...</p>
        ) : adminAccounts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-700 px-4 py-6 text-center text-sm text-slate-400">No admin accounts found.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-cyan-500/10">
            <table className="min-w-[650px] w-full text-left text-sm">
              <thead className="bg-slate-950/70 text-xs uppercase tracking-wide text-cyan-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Admin name</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyan-500/10 bg-slate-950/30">
                {adminAccounts.map((adminAccount) => (
                  <tr key={adminAccount.id} className="text-slate-200">
                    <td className="px-4 py-3 font-medium text-white">{adminAccount.name}</td>
                    <td className="px-4 py-3">{adminAccount.email}</td>
                    <td className="px-4 py-3 capitalize">{adminAccount.role}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{adminAccount.createdAt ? new Date(adminAccount.createdAt).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="mt-8 rounded-2xl border border-cyan-500/10 bg-slate-800/40 p-5">
        <h3 className="mb-4 text-xl font-semibold text-white">Change Password</h3>

        <form onSubmit={handlePasswordChange} className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm text-slate-300">Current Password</label>
            <div className="relative">
              <input
                type={showPassword.current ? 'text' : 'password'}
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                className="w-full rounded-xl border border-cyan-500/20 bg-slate-900/80 px-3 py-2.5 pr-11 text-white outline-none ring-0 placeholder:text-slate-500 focus:border-cyan-400"
                placeholder="Enter current password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => ({ ...prev, current: !prev.current }))}
                className="hidden"
                aria-label={showPassword.current ? 'Hide current password' : 'Show current password'}
              >
                {showPassword.current ? '🐵' : '🙈'}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">New Password</label>
            <div className="relative">
              <input
                type={showPassword.new ? 'text' : 'password'}
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                className="w-full rounded-xl border border-cyan-500/20 bg-slate-900/80 px-3 py-2.5 pr-11 text-white outline-none ring-0 placeholder:text-slate-500 focus:border-cyan-400"
                placeholder="Enter new password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => ({ ...prev, new: !prev.new }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
                aria-label={showPassword.new ? 'Hide new password' : 'Show new password'}
              >
                {showPassword.new ? '🐵' : '🙈'}
              </button>
            </div>
            <div className="mt-2 space-y-1 text-xs">
              {getPasswordRules(passwordForm.newPassword).map((rule) => (
                <p key={rule.label} className={rule.valid ? 'text-emerald-300' : 'text-slate-400'}>
                  {rule.valid ? '✓' : '○'} {rule.label}
                </p>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">Confirm New Password</label>
            <div className="relative">
              <input
                type={showPassword.confirm ? 'text' : 'password'}
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                className="w-full rounded-xl border border-cyan-500/20 bg-slate-900/80 px-3 py-2.5 pr-11 text-white outline-none ring-0 placeholder:text-slate-500 focus:border-cyan-400"
                placeholder="Confirm new password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => ({ ...prev, confirm: !prev.confirm }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
                aria-label={showPassword.confirm ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showPassword.confirm ? '🐵' : '🙈'}
              </button>
            </div>
          </div>

          <div className="md:col-span-2 flex flex-col gap-3">
            {passwordError && <p className="text-sm text-red-300">{passwordError}</p>}
            {passwordSuccess && <p className="text-sm text-emerald-300">{passwordSuccess}</p>}

            <button
              type="submit"
              disabled={updatingPassword}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {updatingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>

      <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-cyan-500/10 bg-slate-800/40 p-5">
        <h3 className="mb-2 text-xl font-semibold text-white">Create Another Admin</h3>
        <p className="mb-5 text-sm text-slate-300">New admin accounts are saved to the admins database collection.</p>
        <form onSubmit={handleCreateAdmin} className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="new-admin-name" className="mb-2 block text-sm text-slate-300">Full name</label>
            <input
              id="new-admin-name"
              type="text"
              value={newAdminForm.name}
              onChange={(event) => setNewAdminForm((current) => ({ ...current, name: event.target.value }))}
              required
              maxLength={100}
              autoComplete="name"
              className="w-full rounded-xl border border-cyan-500/20 bg-slate-900/80 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
              placeholder="Admin name"
            />
          </div>
          <div>
            <label htmlFor="new-admin-email" className="mb-2 block text-sm text-slate-300">Email</label>
            <input
              id="new-admin-email"
              type="email"
              value={newAdminForm.email}
              onChange={(event) => setNewAdminForm((current) => ({ ...current, email: event.target.value }))}
              required
              maxLength={254}
              autoComplete="email"
              className="w-full rounded-xl border border-cyan-500/20 bg-slate-900/80 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
              placeholder="admin@example.com"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="new-admin-password" className="mb-2 block text-sm text-slate-300">Temporary password (minimum 5 characters)</label>
            <input
              id="new-admin-password"
              type="password"
              value={newAdminForm.password}
              onChange={(event) => setNewAdminForm((current) => ({ ...current, password: event.target.value }))}
              required
              minLength={5}
              autoComplete="new-password"
              className="w-full rounded-xl border border-cyan-500/20 bg-slate-900/80 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
              placeholder="Enter a secure password"
            />
            <div className="mt-2 space-y-1 text-xs">
              {getPasswordRules(newAdminForm.password).map((rule) => (
                <p key={rule.label} className={rule.valid ? 'text-emerald-300' : 'text-slate-400'}>
                  {rule.valid ? '✓' : '○'} {rule.label}
                </p>
              ))}
            </div>
          </div>
          <div className="md:col-span-2 flex flex-col gap-3">
            {createAdminError && <p role="alert" className="text-sm text-red-300">{createAdminError}</p>}
            {createAdminSuccess && <p role="status" className="text-sm text-emerald-300">{createAdminSuccess}</p>}
            <button
              type="submit"
              disabled={creatingAdmin}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {creatingAdmin ? 'Creating admin...' : 'Create Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderContent = () => {
    if (showAdminProfileSection) {
      return renderAdminProfileSection();
    }

    if (searchQuery.trim()) {
      const searchIsPending = searchQuery.trim() !== debouncedSearchQuery || searchingUsers || loadingApplications;
      return (
        <div className="space-y-5 rounded-[20px] bg-slate-900/80 p-6 text-slate-100 shadow-sm ring-1 ring-cyan-500/10">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-cyan-300">Dashboard Search</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-50">Results for “{searchQuery.trim()}”</h2>
            <p className="mt-1 text-sm text-slate-300">Searches user accounts and internship applications in the database.</p>
          </div>
          {searchIsPending && <p role="status" className="text-sm text-cyan-200">Searching database...</p>}
          {applicationsError && <p role="alert" className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-200">{applicationsError}</p>}

          <section className="overflow-hidden rounded-xl border border-cyan-500/10">
            <div className="flex items-center justify-between bg-slate-800/90 px-4 py-3">
              <h3 className="font-semibold text-white">Users</h3>
              <span className="text-xs text-cyan-200">{users.length} matches</span>
            </div>
            {userDeleteError && <p role="alert" className="bg-red-500/10 px-4 py-3 text-sm text-red-200">{userDeleteError}</p>}
            {userDeleteNotice && <p role="status" className="bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{userDeleteNotice}</p>}
            <div className="divide-y divide-cyan-500/10">
              {users.length ? users.map((user) => (
                <div key={user.id || user.email} className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/40 px-4 py-3">
                  <div>
                    <p className="font-medium text-white">{user.name}</p>
                    <p className="text-sm text-slate-300">{user.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-cyan-500/10 px-2.5 py-1 text-xs uppercase text-cyan-200">{user.role}</span>
                    {user.role === 'student' && <button type="button" onClick={() => handleDeleteUser(user)} disabled={deletingUserId === user.id} className="rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20 disabled:opacity-50">{deletingUserId === user.id ? 'Deleting...' : 'Delete user data'}</button>}
                  </div>
                </div>
              )) : !searchIsPending && <p className="bg-slate-950/40 px-4 py-4 text-sm text-slate-300">No matching users.</p>}
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-cyan-500/10">
            <div className="flex items-center justify-between bg-slate-800/90 px-4 py-3">
              <h3 className="font-semibold text-white">Internship applications</h3>
              <span className="text-xs text-cyan-200">{applicationPagination.total} matches</span>
            </div>
            <div className="divide-y divide-cyan-500/10">
              {applications.length ? applications.map((application) => (
                <div key={application.id} className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/40 px-4 py-3">
                  <div>
                    <p className="font-medium text-white">{application.name} — {application.internshipTitle}</p>
                    <p className="text-sm text-slate-300">{application.email} · {application.company} · {application.collegeName}</p>
                  </div>
                  <span className="rounded-full bg-cyan-500/10 px-2.5 py-1 text-xs capitalize text-cyan-200">{application.status}</span>
                </div>
              )) : !searchIsPending && <p className="bg-slate-950/40 px-4 py-4 text-sm text-slate-300">No matching internship applications.</p>}
            </div>
            {applicationPagination.totalPages > 1 && (
              <div className="flex items-center justify-between bg-slate-900 px-4 py-3 text-xs text-slate-300">
                <span>Showing page {applicationPage} of {applicationPagination.totalPages}</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => changeApplicationPage(Math.max(1, applicationPage - 1))} disabled={applicationPage <= 1 || loadingApplications} className="rounded border border-cyan-500/20 px-2 py-1 disabled:opacity-40">Previous</button>
                  <button type="button" onClick={() => changeApplicationPage(applicationPage + 1)} disabled={loadingApplications || applicationPage >= applicationPagination.totalPages} className="rounded border border-cyan-500/20 px-2 py-1 disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </section>
        </div>
      );
    }

    switch (activeTab) {
      case 'Chats': {
        const selectedConversation = chatConversations.find((conversation) => conversation.studentId === selectedChatStudentId);
        return (
          <section className="overflow-hidden rounded-[20px] bg-slate-900/80 text-slate-100 shadow-sm ring-1 ring-cyan-500/10">
            <header className="border-b border-cyan-500/10 px-6 py-5">
              <h2 className="text-2xl font-bold text-white">Student chats</h2>
              <p className="mt-1 text-sm text-slate-300">Chat with students and reply to their messages.</p>
            </header>
            {chatError && <p role="alert" className="border-b border-red-500/10 bg-red-500/10 px-5 py-3 text-sm text-red-200">{chatError}</p>}
            <div className="grid min-h-[560px] lg:grid-cols-[320px_1fr]">
              <aside className="max-h-[640px] overflow-y-auto border-b border-cyan-500/10 lg:border-b-0 lg:border-r">
                {loadingChats && chatConversations.length === 0 ? <p className="p-5 text-sm text-slate-400">Loading chats...</p> : chatConversations.length ? chatConversations.map((conversation) => (
                  <button key={conversation.studentId} type="button" onClick={() => { setSelectedChatStudentId(conversation.studentId); setChatError(''); }} className={`block w-full border-b border-slate-800 px-4 py-4 text-left transition ${selectedChatStudentId === conversation.studentId ? 'bg-cyan-500/10' : 'hover:bg-white/[0.03]'}`}>
                    <span className="flex items-center justify-between gap-2"><span className="font-semibold text-white">{conversation.name}</span><span className="text-[10px] text-slate-500">{conversation.updatedAt ? new Date(conversation.updatedAt).toLocaleDateString() : ''}</span></span>
                    <span className="mt-1 block text-xs text-cyan-200">{conversation.internshipDomain || 'Domain not selected'}</span>
                    <span className="mt-2 block truncate text-xs text-slate-400">{conversation.latestSenderRole === 'admin' ? 'You: ' : ''}{conversation.latestMessage}</span>
                  </button>
                )) : <p className="p-5 text-sm text-slate-400">No student chats yet.</p>}
              </aside>
              <div className="flex min-h-[560px] flex-col">
                {selectedConversation ? <>
                  <header className="border-b border-slate-800 px-5 py-4"><h3 className="font-semibold text-white">{selectedConversation.name}</h3><p className="text-xs text-cyan-200">{selectedConversation.email} · {selectedConversation.internshipDomain || 'Domain not selected'}</p></header>
                  <div className="flex-1 space-y-3 overflow-y-auto bg-slate-950/50 p-5">
                    {loadingChatMessages && chatMessages.length === 0 ? <p className="text-sm text-slate-400">Loading conversation...</p> : chatMessages.map((message) => (
                      <div key={message.id} className={`flex ${message.senderRole === 'admin' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm ${message.senderRole === 'admin' ? 'rounded-br-sm bg-cyan-600 text-white' : 'rounded-bl-sm border border-slate-700 bg-slate-900 text-slate-200'}`}>
                          <p className="whitespace-pre-wrap break-words">{message.message}</p>
                          <p className="mt-1 text-[10px] opacity-60">{message.senderRole === 'admin' ? 'You' : selectedConversation.name} · {message.createdAt ? new Date(message.createdAt).toLocaleString() : ''}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAdminChatSend} className="flex gap-2 border-t border-slate-800 p-4">
                    <input value={chatDraft} onChange={(event) => setChatDraft(event.target.value)} maxLength={2000} placeholder="Write a reply..." aria-label="Write a reply" className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400" />
                    <button type="submit" disabled={!chatDraft.trim() || sendingChatMessage} className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-50">{sendingChatMessage ? 'Sending...' : 'Reply'}</button>
                  </form>
                </> : <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-slate-400">Select a student chat to read and reply.</div>}
              </div>
            </div>
          </section>
        );
      }
      case 'Users':
        return (
          <div className="min-w-0 max-w-full rounded-[20px] bg-slate-900/80 p-4 text-slate-100 shadow-sm ring-1 ring-cyan-500/10 sm:p-6">
            <h2 className="text-2xl font-bold text-slate-50">Users</h2>
            <p className="mt-1 text-sm text-slate-300">Deleting a student also removes their applications, certificates, and assignment uploads.</p>
            {userDeleteError && <p role="alert" className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-200">{userDeleteError}</p>}
            {userDeleteNotice && <p role="status" className="mt-4 rounded-lg bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{userDeleteNotice}</p>}
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl bg-slate-800/80 p-4 ring-1 ring-cyan-500/10">
                <p className="text-sm text-slate-300">Total Registered</p>
                <p className="mt-2 text-3xl font-bold text-slate-50">{summary.totalUsers || 0}</p>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-4 ring-1 ring-cyan-500/10">
                <p className="text-sm text-slate-300">Students</p>
                <p className="mt-2 text-3xl font-bold text-slate-50">{summary.studentCount || 0}</p>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-4 ring-1 ring-cyan-500/10">
                <p className="text-sm text-slate-300">Admins</p>
                <p className="mt-2 text-3xl font-bold text-slate-50">{summary.adminCount || 0}</p>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-4 ring-1 ring-cyan-500/10">
                <p className="text-sm text-slate-300">Live Records</p>
                <p className="mt-2 text-3xl font-bold text-slate-50">{users.length || 0}</p>
              </div>
            </div>

            <div className="mt-6 min-w-0 max-w-full overflow-hidden rounded-xl border border-cyan-500/10 bg-slate-950/40">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/10 bg-slate-900/70 px-4 py-3">
                <h3 className="text-lg font-semibold text-slate-50">Registered Users</h3>
                <span className="text-sm text-cyan-200">{users.length} users</span>
              </div>

              <div className="max-h-[560px] min-w-0 overflow-y-auto">
                {loadingUsers ? (
                  <div className="px-4 py-5 text-sm text-slate-300">Loading users...</div>
                ) : users.length > 0 ? (
                  <>
                    <div className="grid gap-3 p-3 2xl:hidden">
                      {users.map((user) => (
                        <article key={`card-${user.id || user.email}`} className="min-w-0 rounded-xl border border-cyan-500/10 bg-slate-900/80 p-3">
                          <div className="min-w-0">
                            <h4 className="break-words font-semibold text-slate-50">{user.name}</h4>
                            <p className="mt-1 break-all text-xs text-slate-300">{user.email}</p>
                          </div>
                          <dl className="mt-3 grid min-w-0 gap-3 text-sm sm:grid-cols-2">
                            <div className="min-w-0"><dt className="text-xs font-medium text-slate-400">Student ID</dt><dd className="mt-1 break-all font-mono text-xs text-cyan-100">{user.role === 'student' ? (user.adharCard || '—') : '—'}</dd></div>
                            <div className="min-w-0"><dt className="text-xs font-medium text-slate-400">Internship domain</dt><dd className="mt-1 break-words text-slate-200">{user.role === 'student' ? (user.internshipDomain || '—') : '—'}</dd></div>
                            <div className="min-w-0 sm:col-span-2"><dt className="text-xs font-medium text-slate-400">Internship month</dt><dd className="mt-1 break-words text-slate-200">{user.role === 'student' && user.internships?.length ? [...new Set(user.internships.map((application) => application.duration).filter(Boolean))].join(', ') : '—'}</dd></div>
                          </dl>
                          <div className="mt-3 flex flex-wrap gap-2 border-t border-cyan-500/10 pt-3">
                            {user.role === 'student' && <button type="button" onClick={() => navigate(`/admin-dashboard/users/${user.id}`)} className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/20">More</button>}
                            {user.role === 'student' && <button type="button" onClick={() => handleDeleteUser(user)} disabled={deletingUserId === user.id} className="rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50">{deletingUserId === user.id ? 'Deleting...' : 'Delete'}</button>}
                          </div>
                        </article>
                      ))}
                    </div>

                    <div className="hidden min-w-0 overflow-x-auto 2xl:block">
                    <table className="w-full min-w-[1120px] table-fixed text-left text-sm">
                      <thead className="sticky top-0 bg-slate-900 text-xs uppercase tracking-wide text-cyan-200">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Student name</th>
                          <th className="px-4 py-3 font-semibold">Student ID</th>
                          <th className="px-4 py-3 font-semibold">Registered email</th>
                          <th className="px-4 py-3 font-semibold">Internship domain</th>
                          <th className="px-4 py-3 font-semibold">Internship month</th>
                          <th className="px-4 py-3 font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cyan-500/10">
                        {users.map((user) => (
                          <tr key={user.id || user.email} className="text-slate-200 hover:bg-white/[0.03]">
                            <td className="break-words px-4 py-3 font-medium text-slate-50">{user.name}</td>
                            <td className="break-all px-4 py-3 font-mono text-xs text-cyan-100">{user.role === 'student' ? (user.adharCard || '—') : '—'}</td>
                            <td className="break-all px-4 py-3">{user.email}</td>
                            <td className="break-words px-4 py-3">{user.role === 'student' ? (user.internshipDomain || '—') : '—'}</td>
                            <td className="break-words px-4 py-3">
                              {user.role === 'student' && user.internships?.length
                                ? [...new Set(user.internships.map((application) => application.duration).filter(Boolean))].join(', ')
                                : '—'}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-2">
                                {user.role === 'student' && <button type="button" onClick={() => navigate(`/admin-dashboard/users/${user.id}`)} className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/20">More</button>}
                                {user.role === 'student' && <button type="button" onClick={() => handleDeleteUser(user)} disabled={deletingUserId === user.id} className="rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50">{deletingUserId === user.id ? 'Deleting...' : 'Delete'}</button>}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </>
                ) : (
                  <div className="px-4 py-5 text-sm text-slate-300">
                    {searchQuery.trim() ? 'No users match your search.' : 'No users registered yet.'}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 'Intern Messages':
        return (
          <div className="rounded-[20px] bg-slate-900/80 p-6 shadow-sm ring-1 ring-cyan-500/10 text-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-50">Intern Messages</h2>
                <p className="mt-1 text-sm text-slate-300">Intern applications and messages / queries: {applicationPagination.total}</p>
              </div>
              <button
                type="button"
                onClick={refreshApplications}
                disabled={loadingApplications}
                className="rounded-lg border border-cyan-400/30 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/10 disabled:opacity-50"
              >
                {loadingApplications ? 'Loading...' : 'Refresh'}
              </button>
            </div>

            {applicationsError && <p role="alert" className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-200">{applicationsError}</p>}
            {applicationsNotice && <p role="status" className="mt-4 rounded-lg bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{applicationsNotice}</p>}

            <div className="mt-5 overflow-x-auto rounded-xl border border-cyan-500/10">
              <table className="min-w-[1400px] w-full text-left text-sm">
                <thead className="bg-slate-800/90 text-xs uppercase tracking-wide text-cyan-200">
                  <tr>
                    <th className="px-4 py-3">Applicant</th>
                    <th className="px-4 py-3">Intern ID</th>
                    <th className="px-4 py-3">Aadhaar</th>
                    <th className="px-4 py-3">Internship</th>
                    <th className="px-4 py-3">College / Contact</th>
                    <th className="px-4 py-3">Intern message</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Applied</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-500/10 bg-slate-950/40">
                  {loadingApplications ? (
                    <tr><td colSpan="10" className="px-4 py-8 text-center text-slate-300">Loading intern messages...</td></tr>
                  ) : applications.length === 0 ? (
                    <tr><td colSpan="10" className="px-4 py-8 text-center text-slate-300">No intern messages found.</td></tr>
                  ) : applications.map((application) => (
                    <React.Fragment key={application.id}>
                      <tr className="align-top">
                        <td className="px-4 py-4">
                          <p className="font-semibold text-white">{application.name}</p>
                          <p className="mt-1 text-slate-300">{application.email}</p>
                        </td>
                        <td className="max-w-44 break-all px-4 py-4 text-xs text-slate-300">{application.applicantId || '—'}</td>
                        <td className="whitespace-nowrap px-4 py-4 font-mono text-slate-200">{application.adharCard || '—'}</td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-white">{application.internshipTitle}</p>
                          <p className="mt-1 text-slate-300">{application.company}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-slate-200">{application.collegeName}</p>
                          <p className="mt-1 text-slate-300">{application.mobileNumber}</p>
                        </td>
                        <td className="max-w-xs px-4 py-4 text-slate-300">{application.message || <span className="text-slate-500">No message submitted</span>}</td>
                        <td className="px-4 py-4 text-slate-200">{application.internshipDuration}</td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-cyan-500/10 px-2.5 py-1 text-xs font-medium capitalize text-cyan-200">
                            {application.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-slate-300">
                          {application.createdAt ? new Date(application.createdAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-col items-start gap-2">
                            <button
                              type="button"
                              aria-expanded={expandedApplicationId === application.id}
                              onClick={() => setExpandedApplicationId((current) => current === application.id ? '' : application.id)}
                              className="rounded-lg border border-cyan-400/30 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/10"
                            >
                              {expandedApplicationId === application.id ? 'Hide details' : 'Full details'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteApplication(application)}
                              disabled={deletingApplicationId === application.id}
                              className="rounded-lg border border-red-400/30 px-3 py-1.5 text-xs font-semibold text-red-200 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deletingApplicationId === application.id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedApplicationId === application.id && (
                        <tr>
                          <td colSpan="10" className="px-4 pb-5">
                            <div className="grid gap-3 rounded-xl border border-cyan-500/10 bg-slate-900/80 p-4 sm:grid-cols-2 xl:grid-cols-3">
                              {[
                                ['Application ID', application.id],
                                ['Applicant ID', application.applicantId],
                                ['Full name', application.name],
                                ['Email', application.email],
                                ['Aadhaar', application.adharCard],
                                ['Intern message / query', application.message || 'No message submitted'],
                                ['Mobile number', application.mobileNumber],
                                ['Address', application.address],
                                ['College', application.collegeName],
                                ['Internship title', application.internshipTitle],
                                ['Internship slug', application.internshipSlug],
                                ['Company', application.company],
                                ['Duration', application.internshipDuration],
                                ['Status', application.status],
                                ['Applied at', application.createdAt ? new Date(application.createdAt).toLocaleString() : '—'],
                              ].map(([label, value]) => (
                                <div key={label} className="min-w-0 rounded-lg bg-slate-950/60 p-3">
                                  <p className="text-[11px] uppercase tracking-wide text-slate-400">{label}</p>
                                  <p className="mt-1 break-words text-sm text-slate-100">{value || '—'}</p>
                                </div>
                              ))}
                              <div className="rounded-lg bg-slate-950/60 p-3">
                                <p className="text-[11px] uppercase tracking-wide text-slate-400">Resume</p>
                                {application.resume?.available ? (
                                  <a
                                    href={getAdminApplicationResumeUrl(application.id)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-1 inline-flex text-sm font-semibold text-cyan-300 underline underline-offset-2 hover:text-cyan-100"
                                  >
                                    View {application.resume.originalName || 'resume.pdf'}
                                  </a>
                                ) : (
                                  <p className="mt-1 text-sm text-slate-300">No resume uploaded.</p>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate-300">
              <span>Page {applicationPage} of {Math.max(1, applicationPagination.totalPages || 0)}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => changeApplicationPage(Math.max(1, applicationPage - 1))}
                  disabled={applicationPage <= 1 || loadingApplications}
                  className="rounded-lg border border-cyan-500/20 px-3 py-1.5 disabled:opacity-40"
                >Previous</button>
                <button
                  type="button"
                  onClick={() => changeApplicationPage(applicationPage + 1)}
                  disabled={loadingApplications || applicationPage >= applicationPagination.totalPages}
                  className="rounded-lg border border-cyan-500/20 px-3 py-1.5 disabled:opacity-40"
                >Next</button>
              </div>
            </div>
          </div>
        );
      case 'Assignments': {
        const assignmentsByDomain = weeklyAssignments.reduce((groups, assignment) => {
          const fieldKey = assignment.field || '__all__';
          const weekKey = String(assignment.weekNumber || 'Other');
          groups[fieldKey] ||= {};
          groups[fieldKey][weekKey] ||= [];
          groups[fieldKey][weekKey].push(assignment);
          return groups;
        }, {});
        const sortedDomains = Object.keys(assignmentsByDomain).sort((a, b) => {
          const titleFor = (key) => key === '__all__' ? 'All fields' : assignmentFields.find((field) => field.slug === key)?.title || key;
          return titleFor(a).localeCompare(titleFor(b));
        });
        return (
          <div className="space-y-6 rounded-[20px] bg-slate-900/80 p-6 text-slate-100 shadow-sm ring-1 ring-cyan-500/10">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">Weekly Assignments</h2>
              <p className="mt-1 text-sm text-slate-300">Choose an internship field and application date slot. The matching intern list and count load automatically; interns already assigned work for that week are skipped.</p>
            </div>
            <form onSubmit={handleWeeklyAssignmentSubmit} className="grid gap-4 rounded-xl border border-cyan-500/10 bg-slate-950/50 p-5 md:grid-cols-2">
              <div>
                <label htmlFor="weekly-assignment-week" className="mb-2 block text-sm text-slate-300">Week number</label>
                <input id="weekly-assignment-week" type="number" min="1" max="52" required value={weeklyAssignmentForm.weekNumber} onChange={(event) => { setAssignmentSlotPreview(null); setWeeklyAssignmentForm((current) => ({ ...current, weekNumber: event.target.value })); }} className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-cyan-400" />
              </div>
              <div>
                <label htmlFor="weekly-assignment-field" className="mb-2 block text-sm text-slate-300">Internship field</label>
                <select id="weekly-assignment-field" required value={weeklyAssignmentForm.field} disabled={loadingAssignmentFields || assignmentFields.length === 0} onChange={(event) => { setAssignmentSlotPreview(null); setWeeklyAssignmentForm((current) => ({ ...current, field: event.target.value })); }} className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-cyan-400 disabled:opacity-60">
                  {assignmentFields.length === 0 ? <option value="">{loadingAssignmentFields ? 'Loading fields...' : 'No internship fields found'}</option> : assignmentFields.map((field) => <option key={field.slug} value={field.slug}>{field.title} ({field.studentCount} interns)</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="registration-start" className="mb-2 block text-sm text-slate-300">Application date slot: from</label>
                <input id="registration-start" type="date" required value={weeklyAssignmentForm.startDate} onChange={(event) => { setAssignmentSlotPreview(null); setWeeklyAssignmentForm((current) => ({ ...current, startDate: event.target.value })); }} className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-cyan-400" />
              </div>
              <div>
                <label htmlFor="registration-end" className="mb-2 block text-sm text-slate-300">Application date slot: to</label>
                <input id="registration-end" type="date" required value={weeklyAssignmentForm.endDate} onChange={(event) => { setAssignmentSlotPreview(null); setWeeklyAssignmentForm((current) => ({ ...current, endDate: event.target.value })); }} className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-cyan-400" />
              </div>
              <div>
                <label htmlFor="weekly-assignment-due" className="mb-2 block text-sm text-slate-300">Due date (optional)</label>
                <input id="weekly-assignment-due" type="date" value={weeklyAssignmentForm.dueAt} onChange={(event) => setWeeklyAssignmentForm((current) => ({ ...current, dueAt: event.target.value }))} className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-cyan-400" />
              </div>
              {previewingAssignmentSlot && <p role="status" className="text-sm text-cyan-200 md:col-span-2">Checking interns who applied in this date slot...</p>}
              {assignmentSlotPreview && <div role="status" className="rounded-xl border border-cyan-500/15 bg-cyan-500/5 p-4 text-sm md:col-span-2">
                <p className="font-semibold text-cyan-100">{assignmentSlotPreview.matchingCount} interns applied in this field and date slot; {assignmentSlotPreview.eligibleCount} can receive this assignment.</p>
                <p className="mt-1 text-slate-300">{assignmentSlotPreview.alreadyAssignedCount} matching interns already received an assignment for Week {weeklyAssignmentForm.weekNumber} and will be skipped.</p>
                {assignmentSlotPreview.eligibleStudents?.length > 0 ? <ul className="mt-3 grid max-h-64 gap-1 overflow-y-auto text-xs text-slate-300 sm:grid-cols-2">{assignmentSlotPreview.eligibleStudents.map((student) => <li key={student.id}>{student.name} — {student.email}{student.appliedAt ? ` · Applied ${new Date(student.appliedAt).toLocaleDateString()}` : ''}</li>)}</ul> : <p className="mt-3 text-xs text-slate-400">No unassigned interns match this field and date slot.</p>}
              </div>}
              <div className="md:col-span-2">
                <label htmlFor="weekly-assignment-title" className="mb-2 block text-sm text-slate-300">Assignment title</label>
                <input id="weekly-assignment-title" required maxLength={120} value={weeklyAssignmentForm.title} onChange={(event) => setWeeklyAssignmentForm((current) => ({ ...current, title: event.target.value }))} className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400" placeholder="e.g. Build a responsive portfolio" />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="weekly-assignment-description" className="mb-2 block text-sm text-slate-300">Instructions</label>
                <AssignmentInstructionsEditor value={weeklyAssignmentForm.description} onChange={(description) => setWeeklyAssignmentForm((current) => ({ ...current, description }))} />
              </div>
              {weeklyAssignmentError && <p role="alert" className="text-sm text-red-300 md:col-span-2">{weeklyAssignmentError}</p>}
              {weeklyAssignmentNotice && <p role="status" className="text-sm text-emerald-300 md:col-span-2">{weeklyAssignmentNotice}</p>}
              <div className="md:col-span-2">
                <button type="submit" disabled={creatingWeeklyAssignment || !assignmentSlotPreview?.eligibleCount} className="rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">{creatingWeeklyAssignment ? 'Sending...' : 'Send to eligible interns'}</button>
                {!assignmentSlotPreview && !previewingAssignmentSlot && <p className="mt-2 text-xs text-slate-400">Select the field and application date range to load matching interns.</p>}
              </div>
            </form>
            <section className="space-y-3">
              <h3 className="text-lg font-semibold text-white">Assignments already shared</h3>
              <p className="text-sm text-slate-400">Assignments are grouped by domain first, then by week.</p>
              {loadingWeeklyAssignments ? <p className="rounded-xl bg-slate-950/50 p-4 text-sm text-slate-300">Loading assignments...</p> : weeklyAssignments.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400">No weekly assignments have been sent yet.</p>
              ) : sortedDomains.map((fieldKey) => {
                const weekGroups = assignmentsByDomain[fieldKey];
                const fieldTitle = fieldKey === '__all__'
                  ? 'All fields'
                  : assignmentFields.find((field) => field.slug === fieldKey)?.title || fieldKey;
                const sortedWeeks = Object.keys(weekGroups).sort((a, b) => Number(a) - Number(b));
                const domainAssignments = Object.values(weekGroups).flat();
                return (
                  <details key={fieldKey} className="overflow-hidden rounded-xl border border-cyan-500/15 bg-slate-950/50">
                    <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 px-4 py-4 hover:bg-cyan-500/5">
                      <span className="font-semibold text-cyan-100">{fieldTitle}</span>
                      <span className="text-xs text-slate-400">{sortedWeeks.length} weeks · {domainAssignments.length} assignments</span>
                    </summary>
                    <div className="space-y-2 border-t border-slate-800 p-3">
                      {sortedWeeks.map((week) => (
                        <div key={week} className="flex items-start gap-2">
                          <details className="min-w-0 flex-1 overflow-hidden rounded-lg border border-slate-800 bg-slate-900/50">
                            <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-white hover:bg-white/[0.03]">
                              Week {week}<span className="ml-2 text-xs font-normal text-slate-400">{weekGroups[week].length} {weekGroups[week].length === 1 ? 'assignment' : 'assignments'}</span>
                            </summary>
                            <div className="space-y-3 border-t border-slate-800 p-3">
                            {weekGroups[week].map((assignment) => (
                                <article key={assignment.id} className="rounded-lg border border-cyan-500/10 bg-slate-950/70 p-4">
                                  <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300">{assignment.recipientCount === null ? 'Legacy all-student assignment' : `${assignment.recipientCount} interns`}{assignment.dueAt ? ` · Due ${new Date(assignment.dueAt).toLocaleDateString()}` : ''}</p>
                                  <h4 className="mt-2 font-semibold text-white">{assignment.title}</h4>
                                  {assignment.registrationStart && assignment.registrationEnd && <p className="mt-1 text-xs text-slate-400">Application date slot: {new Date(assignment.registrationStart).toLocaleDateString()} – {new Date(assignment.registrationEnd).toLocaleDateString()}</p>}
                                  <InstructionsText html={assignment.description} className="mt-2 text-slate-300" />
                                </article>
                            ))}
                            </div>
                          </details>
                          <button
                            type="button"
                            onClick={() => handleDeleteAssignmentGroup(week, fieldKey, fieldTitle, weekGroups[week].length)}
                            disabled={deletingAssignmentGroup === `${fieldKey}-${week}`}
                            className="shrink-0 rounded-lg border border-red-400/25 bg-red-500/10 px-3 py-2.5 text-xs font-semibold text-red-200 transition hover:bg-red-500/20 disabled:cursor-wait disabled:opacity-50"
                          >
                            {deletingAssignmentGroup === `${fieldKey}-${week}` ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </details>
                );
              })}
            </section>
          </div>
        );
      }
      case 'User Assignments':
        if (studentId) {
          return (
            <section className="space-y-4 rounded-[20px] bg-slate-900/80 p-6 text-slate-100 shadow-sm ring-1 ring-cyan-500/10">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">Student assignments</p>
                  <h2 className="mt-2 text-2xl font-bold text-white">{selectedAssignmentStudent?.name || 'Student'}’s assignments</h2>
                  <p className="mt-1 text-sm text-slate-300">{selectedAssignmentStudent?.email || ''} · {selectedAssignmentStudent?.assignmentCount || 0} total uploaded</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/admin-dashboard', { state: { adminTab: 'User Assignments' } })}
                  className="rounded-lg border border-cyan-400/20 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/10"
                >
                  Back to students
                </button>
              </div>
              {studentAssignmentsError && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-200">{studentAssignmentsError}</p>}
              {loadingStudentAssignments ? (
                <p className="rounded-xl bg-slate-950/50 p-4 text-sm text-slate-300">Loading this student’s assignments...</p>
              ) : studentAssignmentSubmissions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">This student has no uploaded assignments.</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-cyan-500/10">
                  <table className="min-w-[700px] w-full text-left text-sm">
                    <thead className="bg-slate-950/80 text-xs uppercase tracking-wide text-cyan-200">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Assignment</th>
                        <th className="px-4 py-3 font-semibold">File</th>
                        <th className="px-4 py-3 font-semibold">Submitted</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 font-semibold">Action</th>
                        <th className="px-4 py-3 font-semibold">Approval</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cyan-500/10 bg-slate-900/40">
                      {studentAssignmentSubmissions.map((submission) => (
                        <tr key={submission.id} className="align-top text-slate-200">
                          <td className="px-4 py-3 font-medium text-white">{submission.assignmentTitle}</td>
                          <td className="px-4 py-3">{submission.filename}</td>
                          <td className="whitespace-nowrap px-4 py-3">{submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : '—'}</td>
                          <td className="px-4 py-3">
                            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${submission.approvalStatus === 'approved' ? 'bg-emerald-500/15 text-emerald-200' : 'bg-amber-500/15 text-amber-200'}`}>
                              {submission.approvalStatus === 'approved' ? 'Approved' : 'Pending review'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleAssignmentSubmissionDownload(submission)}
                              disabled={downloadingSubmissionId === submission.id}
                              className="rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/20 disabled:cursor-wait disabled:opacity-60"
                            >
                              {downloadingSubmissionId === submission.id ? 'Loading PDF...' : 'View PDF'}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            {submission.approvalStatus !== 'approved' && (
                              <button
                                type="button"
                                onClick={() => handleApproveAssignmentSubmission(submission)}
                                disabled={approvingSubmissionId === submission.id}
                                className="ml-2 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-wait disabled:opacity-60"
                              >
                                {approvingSubmissionId === submission.id ? 'Approving...' : 'Approve'}
                              </button>
                            )}
                            {submission.approvalStatus === 'approved' && <span className="text-xs font-semibold text-emerald-200">Approved</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          );
        }
        return (
          <div className="space-y-5">
            <section className="space-y-4 rounded-[20px] bg-slate-900/80 p-6 text-slate-100 shadow-sm ring-1 ring-cyan-500/10">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-slate-50">User Assignments</h2>
                  <p className="mt-1 text-sm text-slate-300">Select a student’s assignment count to view their uploaded PDFs.</p>
                </div>
                <span className="text-sm text-slate-400">{assignmentStudentTotal} students with submissions</span>
              </div>
              {assignmentSubmissionsError && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-200">{assignmentSubmissionsError}</p>}
              {loadingAssignmentSubmissions ? (
                <p className="rounded-xl bg-slate-950/50 p-4 text-sm text-slate-300">Loading students...</p>
              ) : assignmentStudents.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">No student assignments have been submitted yet.</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-cyan-500/10">
                  <table className="min-w-[680px] w-full text-left text-sm">
                    <thead className="bg-slate-950/80 text-xs uppercase tracking-wide text-cyan-200">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Student name</th>
                        <th className="px-4 py-3 font-semibold">Registered email</th>
                        <th className="px-4 py-3 font-semibold">Assignments</th>
                        <th className="px-4 py-3 font-semibold">Last submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cyan-500/10 bg-slate-900/40">
                      {assignmentStudents.map((student) => (
                        <tr key={student.id} className={`text-slate-200 transition hover:bg-white/5 ${selectedAssignmentStudent?.id === student.id ? 'bg-cyan-500/10' : ''}`}>
                          <td className="px-4 py-3 font-medium">
                            <button type="button" onClick={() => handleSelectAssignmentStudent(student)} className="text-left text-cyan-100 hover:text-white hover:underline">
                              {student.name}
                            </button>
                          </td>
                          <td className="px-4 py-3">{student.email}</td>
                          <td className="px-4 py-3">
                            <button type="button" onClick={() => handleSelectAssignmentStudent(student)} className="rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/20">
                              View {student.assignmentCount} {student.assignmentCount === 1 ? 'assignment' : 'assignments'}
                            </button>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">{student.lastSubmittedAt ? new Date(student.lastSubmittedAt).toLocaleString() : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

          </div>
        );
      case 'Internship Fields':
        return (
          <div className="space-y-6 rounded-[20px] bg-slate-900/80 p-6 text-slate-100 shadow-sm ring-1 ring-cyan-500/10">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">Manage internship fields</h2>
              <p className="mt-1 text-sm text-slate-300">Add, edit, or remove opportunities stored in the database. Only admins can manage these listings; submitted applications remain available in Intern Messages.</p>
            </div>
            <form onSubmit={handleCreateInternshipOpportunity} className="grid gap-4 rounded-xl border border-cyan-500/10 bg-slate-950/50 p-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label htmlFor="opportunity-logo-file" className="mb-2 block text-sm text-slate-300">Internship card logo</label>
                <input
                  id="opportunity-logo-file"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                  onChange={(event) => setInternshipOpportunityForm((current) => ({ ...current, logoFile: event.target.files?.[0] || null, removeLogo: false }))}
                  className="block w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-500/15 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-cyan-200"
                />
                <p className="mt-1 text-xs text-slate-400">Upload a PNG, JPEG, or WebP image up to 2 MB. It will appear on the public internship card.</p>
                {internshipOpportunityForm.logoFile && <p className="mt-2 text-xs text-cyan-200">Selected: {internshipOpportunityForm.logoFile.name}</p>}
                {!internshipOpportunityForm.logoFile && internshipOpportunityForm.logoUrl && !internshipOpportunityForm.removeLogo && (
                  <div className="mt-3 flex items-center gap-3">
                    <img src={resolveApiAssetUrl(internshipOpportunityForm.logoUrl)} alt="Current internship logo" className="h-12 w-12 rounded-lg bg-slate-950 object-contain p-1" />
                    <label className="flex items-center gap-2 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={internshipOpportunityForm.removeLogo}
                        onChange={(event) => setInternshipOpportunityForm((current) => ({ ...current, removeLogo: event.target.checked }))}
                        className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-500 focus:ring-cyan-500"
                      />
                      Remove current logo
                    </label>
                  </div>
                )}
              </div>
              {[
                ['title', 'Internship title', 'e.g. Backend Developer Intern'],
                ['category', 'Internship field', 'e.g. Web Development'],
                ['duration', 'Duration', 'e.g. 3 months'],
                ['stipend', 'Stipend', 'e.g. ₹15,000/month or Unpaid'],
              ].map(([key, label, placeholder]) => (
                <div key={key}>
                  <label htmlFor={`opportunity-${key}`} className="mb-2 block text-sm text-slate-300">{label}</label>
                  {key === 'duration' ? (
                    <select id={`opportunity-${key}`} required value={internshipOpportunityForm[key]} onChange={(event) => setInternshipOpportunityForm((current) => ({ ...current, [key]: event.target.value }))} className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-cyan-400">
                      {[1, 2, 3, 4, 5, 6].map((months) => <option key={months} value={`${months} months`}>{months} months</option>)}
                    </select>
                  ) : (
                    <input id={`opportunity-${key}`} required maxLength={key === 'category' ? 80 : 120} value={internshipOpportunityForm[key]} onChange={(event) => setInternshipOpportunityForm((current) => ({ ...current, [key]: event.target.value }))} placeholder={placeholder} className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400" />
                  )}
                </div>
              ))}
              <div>
                <label htmlFor="opportunity-type" className="mb-2 block text-sm text-slate-300">Work mode</label>
                <select id="opportunity-type" value={internshipOpportunityForm.type} onChange={(event) => setInternshipOpportunityForm((current) => ({ ...current, type: event.target.value }))} className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-cyan-400">
                  {['Remote', 'Hybrid', 'On-site'].map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="opportunity-tags" className="mb-2 block text-sm text-slate-300">Skills (comma separated)</label>
                <input id="opportunity-tags" maxLength={500} value={internshipOpportunityForm.tags} onChange={(event) => setInternshipOpportunityForm((current) => ({ ...current, tags: event.target.value }))} placeholder="React, Node.js, MongoDB" className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400" />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="opportunity-description" className="mb-2 block text-sm text-slate-300">Description</label>
                <textarea id="opportunity-description" required maxLength={2000} rows={4} value={internshipOpportunityForm.description} onChange={(event) => setInternshipOpportunityForm((current) => ({ ...current, description: event.target.value }))} placeholder="Describe the internship and what the intern will work on..." className="w-full resize-y rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400" />
              </div>
              {internshipOpportunityError && <p role="alert" className="text-sm text-red-300 md:col-span-2">{internshipOpportunityError}</p>}
              {internshipOpportunityNotice && <p role="status" className="text-sm text-emerald-300 md:col-span-2">{internshipOpportunityNotice}</p>}
              <div className="md:col-span-2">
                <button type="submit" disabled={creatingInternshipOpportunity} className="rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">{creatingInternshipOpportunity ? 'Saving...' : editingInternshipId ? 'Save internship changes' : 'Add internship field'}</button>
                {editingInternshipId && <button type="button" onClick={() => { setEditingInternshipId(''); setInternshipOpportunityForm({ logoUrl: '', logoFile: null, removeLogo: false, title: '', category: '', duration: '3 months', stipend: 'Unpaid', type: 'Remote', description: '', tags: '' }); setInternshipOpportunityError(''); }} className="ml-3 rounded-xl border border-slate-600 px-5 py-2.5 text-sm font-semibold text-slate-200">Cancel edit</button>}
              </div>
            </form>
            <section className="space-y-3">
              <h3 className="text-lg font-semibold text-white">Internships on the frontend ({internshipCatalogItems.length})</h3>
              {loadingInternshipCatalog ? <p className="rounded-xl bg-slate-950/50 p-4 text-sm text-slate-300">Loading internship fields...</p> : internshipCatalogItems.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400">No internships in the database yet.</p>
              ) : internshipCatalogItems.map((opportunity) => (
                <article key={opportunity.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-cyan-500/10 bg-slate-950/50 p-4">
                  <div className="min-w-0">
                    {opportunity.logoUrl && <img src={resolveApiAssetUrl(opportunity.logoUrl)} alt="" loading="lazy" referrerPolicy="no-referrer" className="mb-2 h-12 w-12 rounded-lg bg-slate-900 object-contain" />}
                    <h4 className="font-semibold text-white">{opportunity.title}</h4>
                    <p className="mt-1 text-sm text-slate-300">{opportunity.category} · {opportunity.duration} · {opportunity.type}</p>
                    <p className="mt-1 break-all text-xs text-slate-500">/internships/{opportunity.slug}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => handleEditInternship(opportunity)} className="rounded-lg border border-cyan-400/30 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/10">Edit</button>
                    <button type="button" onClick={() => handleDeleteInternship(opportunity)} disabled={deletingInternshipId === opportunity.id} className="rounded-lg border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/10 disabled:opacity-50">{deletingInternshipId === opportunity.id ? 'Deleting...' : 'Delete'}</button>
                  </div>
                </article>
              ))}
            </section>
          </div>
        );
      case 'Internship Domains':
        return (
          <div className="space-y-6 rounded-[20px] bg-slate-900/80 p-6 text-slate-100 shadow-sm ring-1 ring-cyan-500/10">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">Explore Internship Domains</h2>
              <p className="mt-1 text-sm text-slate-300">Manage the category cards shown in Explore Internships. Domain records are stored in the internshipdomin collection.</p>
            </div>
            <form onSubmit={handleSaveInternshipDomain} className="grid gap-4 rounded-xl border border-cyan-500/10 bg-slate-950/50 p-5 md:grid-cols-[1fr_160px_auto] md:items-end">
              <div>
                <label htmlFor="internship-domain-name" className="mb-2 block text-sm text-slate-300">Domain name</label>
                <input id="internship-domain-name" required maxLength={80} value={internshipDomainForm.name} onChange={(event) => setInternshipDomainForm((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Web Development" className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400" />
              </div>
              <div>
                <label htmlFor="internship-domain-icon" className="mb-2 block text-sm text-slate-300">Card icon / emoji</label>
                <input id="internship-domain-icon" maxLength={16} value={internshipDomainForm.icon} onChange={(event) => setInternshipDomainForm((current) => ({ ...current, icon: event.target.value }))} placeholder="✦" className="w-full rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-cyan-400" />
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={savingInternshipDomain} className="rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-60">{savingInternshipDomain ? 'Saving...' : editingInternshipDomainId ? 'Save changes' : 'Add domain'}</button>
                {editingInternshipDomainId && <button type="button" onClick={() => { setEditingInternshipDomainId(''); setInternshipDomainForm({ name: '', icon: '✦' }); }} className="rounded-xl border border-slate-600 px-4 py-2.5 text-sm text-slate-200">Cancel</button>}
              </div>
              {internshipDomainError && <p role="alert" className="text-sm text-red-300 md:col-span-3">{internshipDomainError}</p>}
              {internshipDomainNotice && <p role="status" className="text-sm text-emerald-300 md:col-span-3">{internshipDomainNotice}</p>}
            </form>
            <section className="space-y-3">
              <h3 className="text-lg font-semibold text-white">Explore cards ({internshipDomains.length})</h3>
              {loadingInternshipDomains ? <p className="rounded-xl bg-slate-950/50 p-4 text-sm text-slate-300">Loading domains...</p> : internshipDomains.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400">No internship domains have been added.</p>
              ) : internshipDomains.map((domain) => (
                <article key={domain.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-cyan-500/10 bg-slate-950/50 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-xl text-indigo-300">{domain.icon || '✦'}</span>
                    <div><h4 className="font-semibold text-white">{domain.name}</h4><p className="text-sm text-slate-400">{domain.opportunityCount || 0} internship listings</p></div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setEditingInternshipDomainId(domain.id); setInternshipDomainForm({ name: domain.name, icon: domain.icon || '✦' }); setInternshipDomainError(''); setInternshipDomainNotice(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="rounded-lg border border-cyan-400/30 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/10">Edit</button>
                    <button type="button" onClick={() => handleDeleteInternshipDomain(domain)} disabled={deletingInternshipDomainId === domain.id} className="rounded-lg border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/10 disabled:opacity-50">{deletingInternshipDomainId === domain.id ? 'Deleting...' : 'Delete'}</button>
                  </div>
                </article>
              ))}
            </section>
          </div>
        );
      case 'Website Content':
        return (
          <div className="space-y-6 rounded-[20px] bg-slate-900/80 p-6 text-slate-100 shadow-sm ring-1 ring-cyan-500/10">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">Website Content Manager</h2>
              <p className="mt-1 text-sm text-slate-300">Edit the shared text blocks used on Home, About, Services, Application Paths, Internships, navigation, and footer. Changes are saved in the database and shown across the public frontend.</p>
            </div>
            {loadingWebsiteContent ? <p className="rounded-xl bg-slate-950/50 p-4 text-sm text-slate-300">Loading website content...</p> : (
              <form onSubmit={handleWebsiteContentSave} className="space-y-5 rounded-xl border border-cyan-500/10 bg-slate-950/50 p-5">
                {siteContentFields.map((field) => (
                  <div key={field.key}>
                    <label htmlFor={`site-content-${field.key}`} className="mb-2 block text-sm font-semibold text-slate-200">{field.label}</label>
                    <textarea
                      id={`site-content-${field.key}`}
                      value={websiteContent[field.key] ?? field.value}
                      onChange={(event) => setWebsiteContent((current) => ({ ...current, [field.key]: event.target.value }))}
                      maxLength={2000}
                      rows={field.value.length > 100 ? 3 : 1}
                      className="w-full resize-y rounded-xl border border-cyan-500/20 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                    />
                  </div>
                ))}
                {websiteContentError && <p role="alert" className="text-sm text-red-300">{websiteContentError}</p>}
                {websiteContentNotice && <p role="status" className="text-sm text-emerald-300">{websiteContentNotice}</p>}
                <button type="submit" disabled={savingWebsiteContent} className="rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">{savingWebsiteContent ? 'Saving...' : 'Save website text'}</button>
              </form>
            )}
          </div>
        );
      case 'Applications':
        return (
          <div className="rounded-[20px] bg-slate-900/80 p-6 shadow-sm ring-1 ring-cyan-500/10 text-slate-100">
            <h2 className="text-2xl font-bold text-slate-50">Applications</h2>
            <div className="mt-5 space-y-3 text-sm text-slate-300">
              {['Received', 'Shortlisted', 'Interview', 'Accepted'].map((label, index) => (
                <div key={label} className="flex items-center justify-between rounded-lg bg-slate-800/80 p-3 ring-1 ring-cyan-500/10">
                  <span>{label}</span>
                  <span className="font-semibold text-slate-50">{[120, 54, 21, 12][index]}</span>
                </div>
              ))}
            </div>
          </div>
        );
      case 'Certificates':
        return (
          <div className="rounded-[20px] bg-slate-900/80 p-6 shadow-sm ring-1 ring-cyan-500/10 text-slate-100">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-50">Internship Certificates</h2>
                <p className="mt-1 text-sm text-slate-300">Certificate issue becomes available after the internship end date.</p>
              </div>
              <span className="text-sm text-cyan-200">{certificatePagination.total} applications</span>
            </div>

            {certificateError && <p role="alert" className="mb-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-200">{certificateError}</p>}
            {certificateNotice && <p role="status" className="mb-4 rounded-lg bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{certificateNotice}</p>}

            <div className="overflow-x-auto rounded-xl border border-cyan-500/10">
              <table className="min-w-[900px] w-full text-left text-sm">
                <thead className="bg-slate-800/90 text-xs uppercase tracking-wide text-cyan-200">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Mobile number</th>
                    <th className="px-4 py-3">Internship</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">End date</th>
                    <th className="px-4 py-3">Certificate</th>
                    <th className="px-4 py-3">Delete user</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-500/10 bg-slate-950/40">
                  {loadingCertificates ? (
                    <tr><td colSpan="7" className="px-4 py-8 text-center text-slate-300">Loading certificate records...</td></tr>
                  ) : certificateApplications.length === 0 ? (
                    <tr><td colSpan="7" className="px-4 py-8 text-center text-slate-300">No internship applications found.</td></tr>
                  ) : certificateApplications.map((application) => {
                    const endDate = application.internshipEndDate ? new Date(application.internshipEndDate) : null;
                    const isIssued = Boolean(application.certificateIssuedAt);

                    return (
                      <tr key={application.id}>
                        <td className="px-4 py-4 font-semibold text-white">{application.name}</td>
                        <td className="px-4 py-4 text-slate-200">{application.mobileNumber}</td>
                        <td className="px-4 py-4 text-slate-200">{application.internshipTitle}</td>
                        <td className="px-4 py-4 text-slate-200">{application.internshipDuration}</td>
                        <td className="px-4 py-4 whitespace-nowrap text-slate-200">
                          {endDate ? endDate.toLocaleDateString() : 'Invalid duration'}
                        </td>
                        <td className="px-4 py-4">
                          <button
                            type="button"
                            onClick={() => handleCertificatePreview(application)}
                            disabled={previewingCertificateId === application.id}
                            className="mb-2 block whitespace-nowrap rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-xs font-bold text-cyan-100 transition hover:bg-cyan-500/20 disabled:cursor-wait disabled:opacity-60"
                          >
                            {previewingCertificateId === application.id ? 'Loading preview...' : 'Preview certificate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleIssueCertificate(application)}
                            disabled={isIssued || issuingCertificateId === application.id}
                            title={isIssued ? 'Certificate already issued' : 'Issue certificate now'}
                            className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed ${
                              isIssued
                                ? 'bg-emerald-500 text-emerald-950'
                                : 'bg-red-500 text-white hover:bg-red-400 disabled:opacity-60'
                            }`}
                          >
                            {issuingCertificateId === application.id ? 'Issuing...' : isIssued ? 'Issued' : 'Issue certificate'}
                          </button>
                          {isIssued && (
                            <>
                              <p className="mt-1 text-xs text-emerald-300">{new Date(application.certificateIssuedAt).toLocaleDateString()}</p>
                              <button
                                type="button"
                                onClick={() => handleDeleteCertificate(application)}
                                disabled={deletingCertificateId === application.id}
                                className="mt-2 whitespace-nowrap rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {deletingCertificateId === application.id ? 'Deleting...' : 'Delete certificate'}
                              </button>
                            </>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          {application.studentId ? (
                            <button type="button" onClick={() => handleDeleteUser({ id: application.studentId, name: application.name })} disabled={deletingUserId === application.studentId} className="whitespace-nowrap rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50">
                              {deletingUserId === application.studentId ? 'Deleting...' : 'Delete user'}
                            </button>
                          ) : <span className="text-slate-500">—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {certificatePagination.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
                <span>Page {certificatePage} of {certificatePagination.totalPages}</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => { setLoadingCertificates(true); setCertificateError(''); setCertificatePage((page) => Math.max(1, page - 1)); }} disabled={certificatePage <= 1 || loadingCertificates} className="rounded-lg border border-cyan-500/20 px-3 py-1.5 disabled:opacity-40">Previous</button>
                  <button type="button" onClick={() => { setLoadingCertificates(true); setCertificateError(''); setCertificatePage((page) => page + 1); }} disabled={loadingCertificates || certificatePage >= certificatePagination.totalPages} className="rounded-lg border border-cyan-500/20 px-3 py-1.5 disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </div>
        );
      case 'Settings':
        return (
          <div className="rounded-[20px] bg-slate-900/80 p-6 shadow-sm ring-1 ring-cyan-500/10 text-slate-100">
            <h2 className="text-2xl font-bold text-slate-50">Settings</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {['General', 'Notifications', 'Security', 'Billing'].map((item) => (
                <div key={item} className="rounded-xl bg-slate-800/80 p-4 ring-1 ring-cyan-500/10">
                  <p className="text-lg font-semibold text-slate-50">{item}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'Overview':
      default:
        return renderOverview();
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[radial-gradient(circle_at_top,_rgba(45,212,191,0.16),_transparent_28%),linear-gradient(180deg,#010d18_0%,#071b26_100%)] text-slate-100">
      <div className="flex min-h-screen w-full min-w-0 overflow-hidden">
        <aside className={`fixed left-0 top-0 z-30 h-screen border-r border-cyan-500/10 bg-slate-950/90 px-1 py-4 shadow-2xl shadow-cyan-950/30 backdrop-blur-sm transition-[width] duration-300 sm:px-3 ${isSidebarCollapsed ? 'w-[72px] sm:w-24' : 'w-[min(280px,calc(100vw-4rem))] sm:w-[280px]'}`}>
          <div className={`mb-5 flex items-center ${isSidebarCollapsed ? 'justify-between px-1' : 'justify-between px-2'}`}>
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-cyan-400 to-teal-500 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/40">P</div>
              {!isSidebarCollapsed && <div className="text-2xl font-bold text-cyan-300">Portal</div>}
            </div>
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
              aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-lg text-cyan-200 transition hover:bg-white/10"
            >
              {isSidebarCollapsed ? '›' : '‹'}
            </button>
          </div>

          <div className={`mb-5 flex w-full items-center rounded-xl bg-white/5 text-left shadow-sm ring-1 ring-cyan-400/10 ${isSidebarCollapsed ? 'justify-center p-1 sm:p-2' : 'gap-3 p-3'}`}>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-300 via-teal-300 to-emerald-200 font-bold text-slate-900">
              {profileName.charAt(0).toUpperCase()}
            </div>
            {!isSidebarCollapsed && (
              <>
                <div className="min-w-0 flex-1 leading-tight text-slate-100">
                  <div className="truncate text-[15px] font-semibold">{profileName}</div>
                  <div className="truncate text-[11px] text-slate-300">{profileEmail}</div>
                  <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-cyan-300">{profileRole}</div>
                </div>
                <span className="text-sm text-cyan-300">✎</span>
              </>
            )}
          </div>

          <nav className="h-[calc(100vh-180px)] space-y-1.5 overflow-y-auto pr-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {leftNav.map((item) => {
              const isActiveItem = activeSidebarItem === item;
              const Icon = leftNavIcons[item];

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    if (!studentId && item === activeSidebarItem && !showAdminProfileSection) {
                      refreshActiveTab();
                      return;
                    }
                    if (studentId) {
                      navigate('/admin-dashboard', { state: { adminTab: item === 'Dashboard' ? 'Overview' : item } });
                    }
                    setActiveSidebarItem(item);
                    setShowAdminProfileSection(false);
                    setActiveTab(item === 'Dashboard' ? 'Overview' : item);
                    if (window.innerWidth < 1024) setIsSidebarCollapsed(true);
                    if (item === 'Certificates') {
                      setLoadingCertificates(true);
                      setCertificateError('');
                      setCertificateNotice('');
                    }
                    if (item === 'Assignments') {
                      setLoadingWeeklyAssignments(true);
                      setLoadingAssignmentFields(true);
                      setWeeklyAssignmentError('');
                      setAssignmentSlotPreview(null);
                    }
                    if (item === 'User Assignments') {
                      setLoadingAssignmentSubmissions(true);
                      setAssignmentSubmissionsError('');
                    }
                  }}
                  aria-label={item}
                  title={isSidebarCollapsed ? item : undefined}
                  className={`group relative flex w-full items-center rounded-lg px-3 py-3 text-left text-[15px] transition ${isSidebarCollapsed ? 'justify-center' : 'justify-between'} ${
                    isActiveItem
                      ? 'bg-[#10293f] text-white font-semibold ring-1 ring-cyan-400/20 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.18)]'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
                    <Icon className={`h-5 w-5 shrink-0 ${isActiveItem ? 'text-cyan-200' : 'text-slate-300'}`} aria-hidden="true" />
                    {!isSidebarCollapsed && <span>{item}</span>}
                  </span>
                  {!isSidebarCollapsed && (
                    <span className={`text-xs ${isActiveItem ? 'text-cyan-200' : 'text-slate-400'}`}>
                      {item === 'Dashboard' ? '⌂' : '⋮'}
                    </span>
                  )}
                  {isSidebarCollapsed && (
                    <span className="pointer-events-none invisible absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-cyan-400/20 bg-slate-900 px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100">
                      {item}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className={`min-w-0 w-full flex-1 overflow-x-hidden bg-slate-950/80 transition-[margin] duration-300 ${isSidebarCollapsed ? 'ml-[72px] sm:ml-24' : 'ml-[72px] sm:ml-[280px]'}`}>
          <header className="flex min-h-[72px] w-full min-w-0 flex-wrap items-center justify-between gap-3 border-b border-cyan-500/10 bg-slate-950/90 px-3 py-3 shadow-lg shadow-cyan-950/20 sm:px-6">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30">
                <svg width="22" height="22" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" aria-hidden="true">
                  <path d="M15 2L25 7V15C25 21.5 20.5 27 15 28C9.5 27 5 21.5 5 15V7L15 2Z" stroke="white" strokeWidth="2.2" strokeLinejoin="round" />
                  <path d="M10 15.5L13.5 19L20 12.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="truncate text-base font-bold tracking-wide text-white sm:text-lg">Nexus SDR</span>
            </div>
            <div className="relative ml-auto flex min-w-0 items-center gap-2 sm:gap-4">
              <button
                type="button"
                onClick={refreshActiveTab}
                disabled={isActiveTabRefreshing}
                aria-label={`Refresh ${showAdminProfileSection ? 'admin profile' : activeSidebarItem}`}
                title={`Refresh ${showAdminProfileSection ? 'admin profile' : activeSidebarItem}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-2 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/20 disabled:cursor-wait disabled:opacity-60 sm:px-3"
              >
                <FaSyncAlt className={isActiveTabRefreshing ? 'animate-spin' : ''} aria-hidden="true" />
                <span className="hidden sm:inline">{isActiveTabRefreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowProfileMenu((prev) => !prev)}
                className="flex min-w-0 items-center gap-2 rounded-full bg-slate-900/40 px-2 py-2 shadow-sm ring-1 ring-cyan-300/10 transition hover:bg-slate-800/60 sm:gap-3 sm:px-3"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-teal-500 text-xs font-bold text-slate-950">
                  {profileName.charAt(0).toUpperCase()}
                </div>
                <span className="hidden max-w-32 truncate text-sm font-medium text-cyan-50 sm:inline">{profileName}</span>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 top-[calc(100%+12px)] w-[min(18rem,calc(100vw-6rem))] rounded-2xl border border-cyan-500/10 bg-slate-950/95 p-4 shadow-2xl shadow-cyan-950/40 sm:w-72">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-teal-500 text-lg font-bold text-slate-950">
                      {profileName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold text-slate-50">{profileName}</p>
                      <p className="truncate text-xs text-slate-300">{currentAdmin?.role || 'admin'}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenAdminProfile}
                    className="mt-4 w-full rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-3 py-2 text-left text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/20"
                  >
                    Admin Profile
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-3 py-2 text-left text-sm font-semibold text-slate-950 transition hover:opacity-90"
                  >
                    Admin Logout
                  </button>
                </div>
              )}

            </div>
          </header>

          <div className="w-full min-w-0 max-w-full overflow-x-hidden p-3 sm:p-6">
            {renderContent()}
          </div>

          {previewPdfUrl && (
            <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="PDF preview">
              <section className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-cyan-400/20 bg-slate-950 shadow-2xl">
                <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
                  <h2 className="min-w-0 truncate font-semibold text-white">{previewPdfTitle}</h2>
                  <div className="flex shrink-0 items-center gap-2">
                    <a href={previewPdfUrl} download={previewPdfDownloadName} className="rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/20">Download PDF</a>
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(previewPdfUrl);
                        setPreviewPdfUrl('');
                        setPreviewPdfTitle('');
                      }}
                      className="rounded-lg border border-slate-600 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                    >
                      Close
                    </button>
                  </div>
                </header>
                <iframe title={`PDF preview: ${previewPdfTitle}`} src={previewPdfUrl} className="min-h-0 w-full flex-1 bg-white" />
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
