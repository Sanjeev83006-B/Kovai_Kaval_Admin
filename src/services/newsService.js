/**
 * News & Advisories Service
 * Synchronizes directly with Central PostgreSQL Backend (/api/v1/news)
 */

import { apiGet, apiPatch, apiPost, apiDelete } from './apiClient';

export const formatNewsRow = (row) => ({
  id: String(row.id),
  category: row.category,
  title: row.title,
  desc: row.content,
  content: row.content,
  imageUrl: row.image_url || null,
  contactNumber: row.contact_number || '',
  priority: row.priority || 'NORMAL',
  isLive: !!row.is_published,
  isPublished: !!row.is_published,
  isAlert: !!row.is_alert,
  date: row.created_at ? new Date(row.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent',
  time: row.created_at ? new Date(row.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '',
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const getNewsByCategory = async (category = 'All') => {
  try {
    let endpoint = '/news?includeDrafts=true';
    if (category && category !== 'All' && category !== 'ALL') {
      endpoint += `&category=${encodeURIComponent(category)}`;
    }
    const res = await apiGet(endpoint);
    if (res && res.data) {
      return res.data.map(formatNewsRow);
    }
  } catch (err) {
    console.error('[GET NEWS POSTGRESQL ERROR]:', err);
  }
  return [];
};

export const toggleNewsAlert = async (id, isLive) => {
  try {
    const res = await apiPatch(`/news/${id}`, {
      isPublished: isLive,
    });
    return { success: true, news: formatNewsRow(res.data) };
  } catch (err) {
    console.error('[TOGGLE NEWS ALERT ERROR]:', err);
    throw new Error(err.message || 'Failed to toggle alert status in database.');
  }
};

export const createNewsAdvisory = async (newsData) => {
  try {
    const res = await apiPost('/news', {
      title: newsData.title,
      content: newsData.content || newsData.desc,
      category: newsData.category,
      imageUrl: newsData.imageUrl || null,
      contactNumber: newsData.contactNumber || null,
      priority: newsData.priority || 'NORMAL',
      isPublished: newsData.isPublished !== false,
      isAlert: !!newsData.isAlert,
    });
    return { success: true, news: formatNewsRow(res.data) };
  } catch (err) {
    console.error('[CREATE NEWS ERROR]:', err);
    throw new Error(err.message || 'Failed to publish news advisory to database.');
  }
};

export const updateNewsAdvisory = async (id, newsData) => {
  try {
    const res = await apiPatch(`/news/${id}`, {
      title: newsData.title,
      content: newsData.content || newsData.desc,
      category: newsData.category,
      imageUrl: newsData.imageUrl,
      contactNumber: newsData.contactNumber,
      priority: newsData.priority,
      isPublished: newsData.isPublished,
      isAlert: newsData.isAlert,
    });
    return { success: true, news: formatNewsRow(res.data) };
  } catch (err) {
    console.error('[UPDATE NEWS ERROR]:', err);
    throw new Error(err.message || 'Failed to update news advisory in database.');
  }
};

export const archiveNewsAdvisory = async (id) => {
  try {
    await apiDelete(`/news/${id}`);
    return { success: true };
  } catch (err) {
    console.error('[ARCHIVE NEWS ERROR]:', err);
    throw new Error(err.message || 'Failed to archive news advisory.');
  }
};
