import { D1Database } from "@cloudflare/workers-types";
import { verifyToken } from '../../lib/auth';
import { getUserByUsername, getFollowers, getFollowing, isFollowing } from '../../lib/db';

export interface Env {
  DB: D1Database;
  R2: R2Bucket;
  JWT_SECRET: string;
}

export async function onRequestGet(context: { request: Request; env: Env; params: any }) {
  const { request, env, params } = context;

  try {
    const username = params.username;
    const profile = await getUserByUsername(env.DB, username);

    if (!profile) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Check if current user is viewing their own profile
    let isOwnProfile = false;
    let isFollowingUser = false;

    const cookieHeader = request.headers.get('Cookie');
    if (cookieHeader) {
      const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
        const [key, value] = cookie.trim().split('=');
        acc[key] = value;
        return acc;
      }, {} as Record<string, string>);

      const token = cookies.session;
      if (token) {
        const payload = await verifyToken(token);
        if (payload) {
          isOwnProfile = payload.userId === profile.id;
          if (!isOwnProfile) {
            isFollowingUser = await isFollowing(env.DB, payload.userId, profile.id);
          }
        }
      }
    }

    const [followers, following] = await Promise.all([
      getFollowers(env.DB, profile.id),
      getFollowing(env.DB, profile.id),
    ]);

    return new Response(JSON.stringify({
      profile: {
        id: profile.id,
        username: profile.username,
        role: profile.role,
        bio: profile.bio,
        avatar_url: profile.avatar_url,
        banner_url: profile.banner_url,
        name_color: profile.name_color,
        reputation: profile.reputation,
        banned: profile.banned,
        ban_reason: profile.ban_reason,
        created_at: profile.created_at,
        followers_count: followers.length,
        following_count: following.length,
        is_following: isFollowingUser,
        is_own_profile: isOwnProfile,
      },
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}