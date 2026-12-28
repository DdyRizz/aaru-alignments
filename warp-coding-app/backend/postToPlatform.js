const axios = require('axios');

// Platform posting utilities
class PlatformPoster {
  constructor() {
    this.platforms = {
      tiktok: this.postToTikTok.bind(this),
      threads: this.postToThreads.bind(this),
      linkedin: this.postToLinkedIn.bind(this),
      twitter: this.postToTwitter.bind(this)
    };
  }

  // Main posting function
  async post(formattedContent, route) {
    const { platform } = route;
    const poster = this.platforms[platform];
    
    if (!poster) {
      throw new Error(`Unsupported platform: ${platform}`);
    }

    return await poster(formattedContent, route);
  }

  // TikTok posting (via Pipedream webhook)
  async postToTikTok(formattedContent, route) {
    const webhookUrl = process.env.PIPEDREAM_TIKTOK_WEBHOOK;
    return this.postToWebhook(webhookUrl, {
      content: formattedContent.text,
      platform: 'tiktok',
      metadata: {
        hashtags: formattedContent.hashtags,
        suggestions: formattedContent.suggestions,
        route
      }
    }, 'tiktok');
  }

  // Threads posting (via Pipedream webhook)
  async postToThreads(formattedContent, route) {
    const webhookUrl = process.env.PIPEDREAM_THREADS_WEBHOOK;
    return this.postToWebhook(webhookUrl, {
      content: formattedContent.text,
      platform: 'threads',
      metadata: {
        hashtags: formattedContent.hashtags,
        threadCount: formattedContent.threadCount,
        suggestions: formattedContent.suggestions,
        route
      }
    }, 'threads');
  }

  // LinkedIn posting (via Pipedream webhook)
  async postToLinkedIn(formattedContent, route) {
    const webhookUrl = process.env.PIPEDREAM_LINKEDIN_WEBHOOK;
    return this.postToWebhook(webhookUrl, {
      content: formattedContent.text,
      platform: 'linkedin',
      metadata: {
        hashtags: formattedContent.hashtags,
        suggestions: formattedContent.suggestions,
        route
      }
    }, 'linkedin');
  }

  // Twitter posting (via Pipedream webhook)
  async postToTwitter(formattedContent, route) {
    const webhookUrl = process.env.PIPEDREAM_TWITTER_WEBHOOK;
    return this.postToWebhook(webhookUrl, {
      content: formattedContent.text,
      platform: 'twitter',
      metadata: {
        hashtags: formattedContent.hashtags,
        suggestions: formattedContent.suggestions,
        route
      }
    }, 'twitter');
  }

  async postToWebhook(webhookUrl, payload, platform) {
    const apiKey = process.env.PIPEDREAM_API_KEY;
    let target;

    try {
      target = new URL(webhookUrl);
    } catch {
      return { success: false, platform };
    }

    if (!apiKey || target.protocol !== 'https:' || target.username || target.password) {
      return { success: false, platform };
    }

    try {
      const response = await axios.post(webhookUrl, payload, {
        timeout: 10000,
        maxRedirects: 0,
        maxContentLength: 1024 * 1024,
        maxBodyLength: 64 * 1024,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        }
      });

      return {
        success: true,
        postId: response.data && response.data.postId,
        url: response.data && response.data.url,
        platform
      };
    } catch {
      console.error(`Failed to post to ${platform} webhook`);
      return { success: false, platform };
    }
  }

  // Alternative: Direct API posting (if webhooks are not available)
  async postDirectly(formattedContent, route) {
    const { platform } = route;
    
    switch (platform) {
      case 'twitter':
        return await this.postToTwitterAPI(formattedContent);
      case 'linkedin':
        return await this.postToLinkedInAPI(formattedContent);
      default:
        throw new Error(`Direct posting not implemented for ${platform}`);
    }
  }

  // Direct Twitter API posting
  async postToTwitterAPI(formattedContent) {
    const twitterAPI = process.env.TWITTER_API_URL;
    const bearerToken = process.env.TWITTER_BEARER_TOKEN;
    
    if (!twitterAPI || !bearerToken) {
      throw new Error('Twitter API credentials not configured');
    }

    try {
      if (new URL(twitterAPI).protocol !== 'https:') {
        throw new Error('Twitter API must use HTTPS');
      }
      const response = await axios.post(`${twitterAPI}/2/tweets`, {
        text: formattedContent.text
      }, {
        timeout: 10000,
        maxRedirects: 0,
        maxContentLength: 1024 * 1024,
        maxBodyLength: 64 * 1024,
        headers: {
          'Authorization': `Bearer ${bearerToken}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        success: true,
        postId: response.data.data.id,
        url: `https://twitter.com/user/status/${response.data.data.id}`,
        platform: 'twitter'
      };

    } catch {
      console.error('Failed to post to Twitter API');
      return { success: false, platform: 'twitter' };
    }
  }

  // Direct LinkedIn API posting
  async postToLinkedInAPI(formattedContent) {
    const linkedinAPI = process.env.LINKEDIN_API_URL;
    const accessToken = process.env.LINKEDIN_ACCESS_TOKEN;
    
    if (!linkedinAPI || !accessToken) {
      throw new Error('LinkedIn API credentials not configured');
    }

    try {
      if (new URL(linkedinAPI).protocol !== 'https:') {
        throw new Error('LinkedIn API must use HTTPS');
      }
      const response = await axios.post(`${linkedinAPI}/ugcPosts`, {
        author: `urn:li:person:${process.env.LINKEDIN_PERSON_URN}`,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: {
              text: formattedContent.text
            },
            shareMediaCategory: 'NONE'
          }
        },
        visibility: {
          'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
        }
      }, {
        timeout: 10000,
        maxRedirects: 0,
        maxContentLength: 1024 * 1024,
        maxBodyLength: 64 * 1024,
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-Restli-Protocol-Version': '2.0.0'
        }
      });

      return {
        success: true,
        postId: response.data.id,
        url: response.data.id, // LinkedIn doesn't provide direct URLs
        platform: 'linkedin'
      };

    } catch {
      console.error('Failed to post to LinkedIn API');
      return { success: false, platform: 'linkedin' };
    }
  }
}

module.exports = new PlatformPoster();