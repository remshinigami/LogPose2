import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getUserByUsername, getFollowers, getFollowing, isFollowing } from '@/lib/db';
import { ProfilePageClient } from './ProfilePageClient';

export async function generateStaticParams() {
  // Generate static params for seeded admin users
  const admins = ['Rem', 'Swarz'];
  return admins.map(username => ({ username }));
}

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  return {
    title: `Profile - ${resolvedParams.username}`,
  };
}

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const resolvedParams = await params;
  const profile = await getUserByUsername({} as any, resolvedParams.username);

  if (!profile) {
    notFound();
  }

  // Fetch additional data
  const [followers, following] = await Promise.all([
    getFollowers({} as any, profile.id),
    getFollowing({} as any, profile.id),
  ]);

  // Check if current user is following this profile (we can't know at build time, default to false)
  const isFollowingUser = false;
  const isOwnProfile = false;

  const profileData = {
    ...profile,
    followers_count: followers.length,
    following_count: following.length,
    is_following: isFollowingUser,
    is_own_profile: isOwnProfile,
  };

  return <ProfilePageClient profile={profileData} />;
}