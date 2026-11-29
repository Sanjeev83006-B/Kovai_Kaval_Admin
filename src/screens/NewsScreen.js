import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  TextInput,
  Switch,
  KeyboardAvoidingView,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { useTheme } from '../theme/ThemeContext';
import LogoSvg from '../../assets/Logo.svg';
import {
  getNewsByCategory,
  toggleNewsAlert,
  createNewsAdvisory,
  updateNewsAdvisory,
  archiveNewsAdvisory,
} from '../services/newsService';

const { width } = Dimensions.get('window');

const CATEGORIES = [
  { key: 'Alerts', label: 'Alerts', color: '#DC2626', bg: '#FEE2E2', icon: 'warning-outline' },
  { key: 'Notice', label: 'Notice', color: '#2563EB', bg: '#DBEAFE', icon: 'information-circle-outline' },
  { key: 'Updates', label: 'Updates', color: '#16A34A', bg: '#DCFCE7', icon: 'newspaper-outline' },
  { key: 'Traffic', label: 'Traffic Advisory', color: '#D97706', bg: '#FEF3C7', icon: 'car-outline' },
  { key: 'Public Safety', label: 'Public Safety', color: '#7C3AED', bg: '#EDE9FE', icon: 'shield-checkmark-outline' },
];

const NewsScreen = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState('All');
  const [category, setCategory] = useState('Alerts');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [mediaImage, setMediaImage] = useState(null);
  const [mediaName, setMediaName] = useState('');
  const [mediaSize, setMediaSize] = useState('');
  const [editId, setEditId] = useState(null);

  const [publishing, setPublishing] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [newsFeed, setNewsFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [activeCarouselIdx, setActiveCarouselIdx] = useState(0);

  const loadNews = async () => {
    try {
      const data = await getNewsByCategory(activeTab);
      setNewsFeed(data);
    } catch (err) {
      console.error('[LOAD NEWS ERROR]:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadNews();
  }, [activeTab]);

  const onRefresh = () => {
    setRefreshing(true);
    loadNews();
  };

  // Image Upload Handler (Supports Web file input for JPEG/JPG/PNG)
  const handlePickImage = () => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      let input = document.getElementById('admin-news-file-input');
      if (!input) {
        input = document.createElement('input');
        input.id = 'admin-news-file-input';
        input.type = 'file';
        input.accept = 'image/jpeg,image/jpg,image/png,image/webp';
        input.style.display = 'none';
        document.body.appendChild(input);
      }
      input.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
          setMediaName(file.name);
          const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
          setMediaSize(`${sizeMB} MB • Resolution verified`);
          const reader = new FileReader();
          reader.onload = (uploadEvent) => {
            setMediaImage(uploadEvent.target.result);
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
    } else {
      Alert.alert('Image Upload', 'File upload is supported on Web browser.');
    }
  };

  const handleRemoveImage = () => {
    setMediaImage(null);
    setMediaName('');
    setMediaSize('');
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const input = document.getElementById('admin-news-file-input');
      if (input) input.value = '';
    }
  };

  const handleClear = () => {
    setNewTitle('');
    setNewContent('');
    setContactNumber('');
    setMediaImage(null);
    setMediaName('');
    setMediaSize('');
    setEditId(null);
    setCategory('Alerts');
  };

  // Publish Now (isPublished: true)
  const handlePublish = async () => {
    if (!newTitle.trim() || !newContent.trim()) {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.alert('Please enter both Article Title and Description.');
      } else {
        Alert.alert('Validation Error', 'Please enter both Article Title and Description.');
      }
      return;
    }

    setPublishing(true);
    try {
      const payload = {
        title: newTitle.trim(),
        content: newContent.trim(),
        category,
        contactNumber: contactNumber.trim() || null,
        imageUrl: mediaImage || null,
        isPublished: true,
        isAlert: category === 'Alerts',
      };

      if (editId) {
        await updateNewsAdvisory(editId, payload);
      } else {
        await createNewsAdvisory(payload);
      }

      handleClear();
      await loadNews();
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.alert(editId ? 'Article successfully updated!' : 'Article published live to Citizen & Police apps!');
      }
    } catch (err) {
      console.error('[PUBLISH ERROR]:', err);
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.alert('Publishing failed: ' + err.message);
      }
    } finally {
      setPublishing(false);
    }
  };

  // Save as Draft (isPublished: false)
  const handleSaveDraft = async () => {
    if (!newTitle.trim()) {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.alert('Please enter at least an Article Title to save a draft.');
      } else {
        Alert.alert('Validation Error', 'Please enter at least an Article Title to save a draft.');
      }
      return;
    }

    setSavingDraft(true);
    try {
      const payload = {
        title: newTitle.trim(),
        content: newContent.trim() || 'Draft in progress...',
        category,
        contactNumber: contactNumber.trim() || null,
        imageUrl: mediaImage || null,
        isPublished: false,
        isAlert: false,
      };

      if (editId) {
        await updateNewsAdvisory(editId, payload);
      } else {
        await createNewsAdvisory(payload);
      }

      handleClear();
      await loadNews();
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.alert('Draft saved successfully to Central Database.');
      }
    } catch (err) {
      console.error('[DRAFT ERROR]:', err);
    } finally {
      setSavingDraft(false);
    }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setNewTitle(item.title);
    setNewContent(item.desc || item.content || '');
    setCategory(item.category || 'Alerts');
    setContactNumber(item.contactNumber || '');
    if (item.imageUrl) {
      setMediaImage(item.imageUrl);
      setMediaName('press_media_attached.jpg');
      setMediaSize('Resolution verified');
    } else {
      setMediaImage(null);
      setMediaName('');
      setMediaSize('');
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.confirm('Are you sure you want to delete/archive this advisory from the database?')
      : true;

    if (!confirmDelete) return;

    try {
      await archiveNewsAdvisory(id);
      if (editId === id) handleClear();
      await loadNews();
    } catch (err) {
      console.error('[DELETE ERROR]:', err);
    }
  };

  const handleToggle = async (id, currentVal) => {
    setTogglingId(id);
    try {
      await toggleNewsAlert(id, !currentVal);
      await loadNews();
    } catch (err) {
      console.error(err);
    } finally {
      setTogglingId(null);
    }
  };

  const publishedArticles = newsFeed.filter((item) => item.isLive);
  const activeCount = publishedArticles.length;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.headerBackground }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Header */}
        <View style={[styles.header, { backgroundColor: colors.headerBackground, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => navigation.navigate('Menu')} style={styles.menuIcon}>
            <Ionicons name="menu" size={28} color={colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <LogoSvg width={35} height={35} />
            <View style={styles.headerTitleContainer}>
              <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>KOVAI KAVAL</Text>
              <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>ADMINISTRATION • Monitor</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.profileIcon, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.7}
          >
            <Ionicons name="person" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Scrollable Content */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
        >
          {/* Top Banner */}
          <View style={styles.banner}>
            <View style={styles.bannerLeft}>
              <View style={styles.bannerDot} />
              <View>
                <Text style={styles.bannerTitle}>NEWS PORTAL • CENTRAL LIVE SYNC</Text>
                <Text style={styles.bannerSub}>Reflects on Citizen App & Police Portal instantly</Text>
              </View>
            </View>
            <View style={styles.badgeOnline}>
              <Text style={styles.badgeOnlineText}>Online ({newsFeed.length} Total)</Text>
            </View>
          </View>

          {/* Latest Published News Header */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitleBig}>Latest Published{'\n'}News</Text>
            <View style={styles.headerRightGroup}>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>{String(activeCount).padStart(2, '0')}{'\n'}Active</Text>
              </View>
              <TouchableOpacity style={styles.viewAllBtn} onPress={() => setActiveTab('All')}>
                <Text style={styles.viewAllText}>View{'\n'}All</Text>
                <Ionicons name="chevron-forward" size={12} color={colors.textDark} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Horizontal Carousel (Displays Top Published Articles) */}
          {publishedArticles.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.carousel}>
              {publishedArticles.slice(0, 5).map((item) => (
                <View key={`carousel-${item.id}`} style={styles.newsCard}>
                  {/* Image Display */}
                  <View style={styles.newsImageContainer}>
                    {item.imageUrl ? (
                      <Image source={{ uri: item.imageUrl }} style={styles.carouselCardImg} resizeMode="cover" />
                    ) : (
                      <View style={styles.cardImageFallback}>
                        <Ionicons name="newspaper-outline" size={42} color="rgba(255,255,255,0.4)" />
                      </View>
                    )}
                    <View style={styles.newsImageOverlay}>
                      <View style={styles.newsImageTopRow}>
                        <View style={[styles.tagBadge, { backgroundColor: item.category === 'Alerts' ? '#DC2626' : item.category === 'Notice' ? '#2563EB' : '#059669' }]}>
                          <Text style={styles.tagBadgeText}>{item.category.toUpperCase()}</Text>
                        </View>
                        <View style={styles.publishedBadge}>
                          <View style={styles.greenSmallDot} />
                          <Text style={styles.publishedBadgeText}>Live</Text>
                        </View>
                      </View>
                      <View style={styles.newsImageBottomRow}>
                        <Ionicons name="calendar-outline" size={12} color="#FFF" />
                        <Text style={styles.newsDateText}>{item.date} • {item.time || 'Official Release'}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.newsCardContent}>
                    <Text style={styles.newsCardTitle} numberOfLines={2}>{item.title}</Text>
                    <Text style={styles.newsCardDesc} numberOfLines={2}>
                      {item.desc || item.content}
                    </Text>
                    {item.contactNumber ? (
                      <View style={styles.contactRow}>
                        <Ionicons name="call-outline" size={12} color={colors.primary} />
                        <Text style={styles.contactText}>Helpline: {item.contactNumber}</Text>
                      </View>
                    ) : null}
                    <View style={styles.newsCardFooter}>
                      <View style={styles.viewsContainer}>
                        <Ionicons name="globe-outline" size={14} color={colors.textMuted} />
                        <Text style={styles.viewsText}>Public Feed</Text>
                      </View>
                      <View style={styles.actionsContainer}>
                        <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item)}>
                          <Ionicons name="pencil" size={14} color={colors.primary} />
                          <Text style={styles.editBtnText}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.archiveBtn} onPress={() => handleDelete(item.id)}>
                          <Ionicons name="trash-outline" size={14} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyCarouselBox}>
              <Text style={styles.emptyCarouselText}>No active published bulletins. Use the form below to publish your first announcement.</Text>
            </View>
          )}

          {/* Form Card Header */}
          <View style={[styles.sectionHeader, { marginTop: 20, alignItems: 'center' }]}>
            <View>
              <Text style={styles.sectionTitle}>
                {editId ? `Edit Advisory #${editId}` : 'Publish / Update Bulletin'}
              </Text>
              <Text style={styles.sectionSubtitle}>Broadcast to Citizen & Police applications</Text>
            </View>
            {editId && (
              <TouchableOpacity style={styles.cancelEditBtn} onPress={handleClear}>
                <Ionicons name="close-circle-outline" size={16} color="#DC2626" />
                <Text style={styles.cancelEditText}>Cancel Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Category Filters */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
            {['All', 'Alerts', 'Notice', 'Updates', 'Traffic', 'Public Safety'].map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.filterTab, activeTab === tab && styles.filterTabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.filterTabText, activeTab === tab && styles.filterTabTextActive]}>{tab}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Form Card */}
          <View style={styles.formCard}>
            <View style={styles.formCardHeader}>
              <View style={styles.formCardHeaderLeft}>
                <Ionicons name="document-text-outline" size={18} color={colors.primary} />
                <Text style={styles.formCardTitle}>
                  {editId ? `Editing Advisory #${editId}` : 'Publish / Update Bulletin'}
                </Text>
              </View>
              <View style={styles.directSyncBadge}>
                <Text style={styles.directSyncText}>DIRECT SYNC</Text>
              </View>
            </View>
            <Text style={styles.formCardDesc}>
              Bulletins published here instantly reflect in the Kovai Kaval Citizen App and Police Officer Dashboard.
            </Text>

            {/* 1. Article Title */}
            <Text style={styles.inputLabel}>Article Title / Heading *</Text>
            <View style={styles.inputBox}>
              <TextInput
                style={[styles.inputText, { width: '100%' }]}
                placeholder="Enter bulletin headline (e.g., Heavy Rain Flood Alert in Peelamedu)..."
                placeholderTextColor={colors.textLight}
                value={newTitle}
                onChangeText={setNewTitle}
              />
            </View>

            {/* 2. Category Selection (Alerts, Notice, Updates) */}
            <Text style={styles.inputLabel}>Heading / Category *</Text>
            <View style={styles.radioGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.key}
                  style={[
                    styles.radioItem,
                    category === cat.key && { backgroundColor: cat.bg, borderColor: cat.color },
                  ]}
                  onPress={() => setCategory(cat.key)}
                >
                  <Ionicons
                    name={category === cat.key ? 'radio-button-on' : 'radio-button-off'}
                    size={16}
                    color={category === cat.key ? cat.color : colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.radioText,
                      category === cat.key && { color: cat.color, fontWeight: '700' },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* 3. Featured Press Media (Real Image Upload with Preview & Remove) */}
            <Text style={styles.inputLabel}>Featured Press Media (JPEG / JPG format)</Text>
            <View style={styles.mediaBox}>
              {mediaImage ? (
                <Image source={{ uri: mediaImage }} style={styles.mediaPreviewThumb} resizeMode="cover" />
              ) : (
                <View style={styles.mediaThumbPlaceholder}>
                  <Ionicons name="image-outline" size={26} color={colors.primary} />
                </View>
              )}

              <View style={styles.mediaInfo}>
                <Text style={styles.mediaName} numberOfLines={1}>
                  {mediaName || 'No image attached (Optional)'}
                </Text>
                <Text style={styles.mediaSize}>
                  {mediaSize || 'JPEG, JPG or PNG up to 10 MB'}
                </Text>
                <View style={styles.mediaActionsRow}>
                  <TouchableOpacity onPress={handlePickImage} activeOpacity={0.7}>
                    <Text style={styles.mediaActionText}>
                      {mediaImage ? 'Replace Image' : 'Upload Image (JPEG/JPG)'}
                    </Text>
                  </TouchableOpacity>
                  {mediaImage ? (
                    <>
                      <Text style={styles.mediaActionDot}> • </Text>
                      <TouchableOpacity onPress={handleRemoveImage} activeOpacity={0.7}>
                        <Text style={styles.mediaActionRed}>Remove</Text>
                      </TouchableOpacity>
                    </>
                  ) : null}
                </View>
              </View>
            </View>

            {/* 4. Contact Number Related to News */}
            <Text style={styles.inputLabel}>Contact / Helpline Number (Related to this news)</Text>
            <View style={styles.inputBox}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="call-outline" size={16} color={colors.textMuted} style={{ marginRight: 8 }} />
                <TextInput
                  style={[styles.inputText, { flex: 1 }]}
                  placeholder="e.g. 1930 / 0422-2300100 / +91 94432 10987"
                  placeholderTextColor={colors.textLight}
                  value={contactNumber}
                  onChangeText={setContactNumber}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            {/* 5. Description / Content */}
            <View style={styles.labelRow}>
              <Text style={styles.inputLabel}>Description / Content *</Text>
              <Text style={styles.wordCount}>{newContent.length} chars</Text>
            </View>
            <View style={[styles.inputBox, { height: 110, alignItems: 'flex-start' }]}>
              <TextInput
                style={[styles.inputText, { width: '100%', height: '100%', textAlignVertical: 'top' }]}
                placeholder="Type detailed event instructions, safety guidelines, diversion routes, or emergency notice for citizens..."
                placeholderTextColor={colors.textLight}
                value={newContent}
                onChangeText={setNewContent}
                multiline
              />
            </View>

            {/* Action Buttons: Publish, Save Draft, Clear */}
            <View style={styles.formButtonsRow}>
              <TouchableOpacity style={styles.clearBtn} onPress={handleClear} activeOpacity={0.7}>
                <Ionicons name="refresh-outline" size={14} color={colors.textDark} style={{ marginRight: 4 }} />
                <Text style={styles.clearBtnText}>Clear</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.draftBtn, savingDraft && { opacity: 0.6 }]}
                onPress={handleSaveDraft}
                disabled={savingDraft || publishing}
                activeOpacity={0.7}
              >
                <Ionicons name="save-outline" size={14} color={colors.primary} style={{ marginRight: 4 }} />
                <Text style={styles.draftBtnText}>{savingDraft ? 'Saving...' : 'Save Draft'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.publishBtn, publishing && { opacity: 0.7 }]}
                onPress={handlePublish}
                disabled={publishing || savingDraft}
                activeOpacity={0.8}
              >
                <Ionicons name="send" size={14} color="#FFF" style={{ marginRight: 6 }} />
                <Text style={styles.publishBtnText}>
                  {publishing ? 'Publishing...' : editId ? 'Update News' : 'Publish Now'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* News Feed Management List */}
          <View style={[styles.sectionHeader, { marginTop: 10 }]}>
            <Text style={styles.sectionTitle}>All Bulletins in Database ({newsFeed.length})</Text>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 30 }} />
          ) : newsFeed.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="folder-open-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>No bulletins found in this category.</Text>
            </View>
          ) : (
            <View style={styles.feedContainer}>
              {newsFeed.map((item) => (
                <View key={item.id} style={[styles.feedItem, !item.isLive && styles.feedItemDraft]}>
                  <View style={styles.feedHeaderRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <View
                        style={[
                          styles.feedCategoryBadge,
                          {
                            backgroundColor:
                              item.category === 'Alerts'
                                ? '#FEE2E2'
                                : item.category === 'Notice'
                                ? '#DBEAFE'
                                : '#DCFCE7',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.feedCategoryText,
                            {
                              color:
                                item.category === 'Alerts'
                                ? '#DC2626'
                                : item.category === 'Notice'
                                ? '#2563EB'
                                : '#16A34A',
                            },
                          ]}
                        >
                          {item.category.toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.feedStatusText}>
                        • {item.isLive ? 'PUBLISHED (LIVE)' : 'DRAFT (OFFLINE)'}
                      </Text>
                    </View>

                    {togglingId === item.id ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <Switch
                        value={item.isLive}
                        onValueChange={() => handleToggle(item.id, item.isLive)}
                        trackColor={{ false: '#CBD5E1', true: colors.primary }}
                        thumbColor="#FFF"
                      />
                    )}
                  </View>

                  <View style={styles.feedBodyRow}>
                    {item.imageUrl ? (
                      <Image source={{ uri: item.imageUrl }} style={styles.feedThumbImg} resizeMode="cover" />
                    ) : null}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.feedTitle}>{item.title}</Text>
                      <Text style={styles.feedDesc} numberOfLines={2}>
                        {item.desc || item.content}
                      </Text>
                    </View>
                  </View>

                  {item.contactNumber ? (
                    <View style={styles.feedContactPill}>
                      <Ionicons name="call" size={11} color="#00288E" />
                      <Text style={styles.feedContactPillText}>Helpline: {item.contactNumber}</Text>
                    </View>
                  ) : null}

                  <View style={styles.feedFooterRow}>
                    <View style={styles.feedFooterLeft}>
                      {item.isLive ? (
                        <>
                          <Ionicons name="checkmark-circle" size={13} color="#10B981" />
                          <Text style={styles.feedFooterStats}> Visible on Citizen & Police Apps • {item.date}</Text>
                        </>
                      ) : (
                        <>
                          <View style={styles.unpublishedBadge}>
                            <Text style={styles.unpublishedBadgeText}>Draft Only</Text>
                          </View>
                          <Text style={styles.feedFooterStats}> Not visible to public • {item.date}</Text>
                        </>
                      )}
                    </View>
                    <View style={styles.feedFooterRight}>
                      <TouchableOpacity style={styles.smallIconBtn} onPress={() => handleEdit(item)}>
                        <Ionicons name="pencil" size={13} color={colors.textDark} />
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.smallIconBtn} onPress={() => handleDelete(item.id)}>
                        <Ionicons name="trash-outline" size={13} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {/* Bottom Tab Bar */}
        <View style={[styles.bottomTabBar, { backgroundColor: colors.bottomBarBackground, borderTopColor: colors.border }]}>
          <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('AdminDashboard')}>
            <Ionicons name="shield-checkmark" size={24} color={colors.textPrimary} />
            <Text style={[styles.tabLabel, { color: colors.textPrimary }]}>Monitor</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tabItem}
            onPress={() => navigation.navigate('Services')}
            activeOpacity={0.7}
          >
            <Ionicons name="layers-outline" size={24} color={colors.textMuted} />
            <Text style={[styles.tabLabel, { color: colors.textMuted }]}>Services</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tabItem}
            onPress={() => navigation.navigate('LocationMap')}
            activeOpacity={0.7}
          >
            <Ionicons name="location-outline" size={24} color={colors.textMuted} />
            <Text style={[styles.tabLabel, { color: colors.textMuted }]}>Location</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tabItem}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.7}
          >
            <Ionicons name="settings-outline" size={24} color={colors.textMuted} />
            <Text style={[styles.tabLabel, { color: colors.textMuted }]}>Profile</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  menuIcon: {
    padding: 5,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleContainer: {
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#00288E',
  },
  headerSubtitle: {
    fontSize: 9,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 1,
  },
  profileIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#00288E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  banner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 2,
    borderTopColor: '#2563EB',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  bannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 10,
  },
  bannerTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#00288E',
    letterSpacing: 0.5,
  },
  bannerSub: {
    fontSize: 9.5,
    color: '#64748B',
    marginTop: 2,
  },
  badgeOnline: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  badgeOnlineText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563EB',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitleBig: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 28,
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  activeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1E40AF',
    textAlign: 'center',
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'right',
    marginRight: 4,
  },
  carousel: {
    paddingLeft: 20,
  },
  newsCard: {
    width: width * 0.82,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  newsImageContainer: {
    height: 150,
    backgroundColor: '#0F172A',
    position: 'relative',
  },
  carouselCardImg: {
    width: '100%',
    height: '100%',
  },
  cardImageFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  newsImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 12,
    justifyContent: 'space-between',
  },
  newsImageTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  publishedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  greenSmallDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 4,
  },
  publishedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0F172A',
  },
  newsImageBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  newsDateText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#FFF',
    marginLeft: 6,
  },
  newsCardContent: {
    padding: 14,
  },
  newsCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
    lineHeight: 19,
  },
  newsCardDesc: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
    marginBottom: 8,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  contactText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#00288E',
    marginLeft: 5,
  },
  newsCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  viewsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewsText: {
    fontSize: 10.5,
    color: '#64748B',
    marginLeft: 5,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginRight: 8,
  },
  editBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563EB',
    marginLeft: 4,
  },
  archiveBtn: {
    padding: 6,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
  },
  emptyCarouselBox: {
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  emptyCarouselText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  cancelEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  cancelEditText: {
    color: '#DC2626',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  filtersScroll: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  filterTabActive: {
    backgroundColor: '#00288E',
    borderColor: '#00288E',
  },
  filterTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  formCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  formCardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  formCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginLeft: 8,
  },
  directSyncBadge: {
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  directSyncText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#7C3AED',
  },
  formCardDesc: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 18,
    lineHeight: 16,
  },
  inputLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
  },
  inputBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  inputText: {
    fontSize: 13,
    color: '#0F172A',
  },
  radioGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  radioText: {
    fontSize: 11.5,
    color: '#334155',
    marginLeft: 6,
    fontWeight: '500',
  },
  mediaBox: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  mediaThumbPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  mediaPreviewThumb: {
    width: 52,
    height: 52,
    borderRadius: 8,
    marginRight: 12,
  },
  mediaInfo: {
    flex: 1,
  },
  mediaName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  mediaSize: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
    marginBottom: 4,
  },
  mediaActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mediaActionText: {
    fontSize: 11,
    color: '#2563EB',
    fontWeight: '700',
  },
  mediaActionDot: {
    fontSize: 10,
    color: '#94A3B8',
    marginHorizontal: 6,
  },
  mediaActionRed: {
    fontSize: 11,
    color: '#EF4444',
    fontWeight: '700',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wordCount: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 6,
  },
  formButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 8,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  draftBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  draftBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E40AF',
  },
  publishBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00288E',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  publishBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  feedContainer: {
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  feedItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2,
  },
  feedItemDraft: {
    backgroundColor: '#F8FAFC',
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
  },
  feedHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  feedCategoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  feedCategoryText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  feedStatusText: {
    fontSize: 10,
    color: '#64748B',
    marginLeft: 6,
    fontWeight: '600',
  },
  feedBodyRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  feedThumbImg: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  feedTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
    lineHeight: 18,
  },
  feedDesc: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
  },
  feedContactPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  feedContactPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#00288E',
    marginLeft: 5,
  },
  feedFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  feedFooterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  feedFooterStats: {
    fontSize: 10,
    color: '#64748B',
  },
  unpublishedBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  unpublishedBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#92400E',
  },
  feedFooterRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  smallIconBtn: {
    padding: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    marginLeft: 6,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 10,
  },
  bottomTabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 2,
    fontWeight: '600',
  },
});

export default NewsScreen;
