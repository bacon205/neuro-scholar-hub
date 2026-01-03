'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { SOCIAL_PLATFORMS } from '@/lib/constants';

interface SocialLink {
  platform: string;
  url: string;
  icon?: string;
}

export default function AdminProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [occupation, setOccupation] = useState('');
  const [bioEn, setBioEn] = useState('');
  const [bioFr, setBioFr] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/profile');
      if (response.ok) {
        const { data } = await response.json();
        setOccupation(data.profile.occupation || '');
        const bio = data.profile.bio as { en: string; fr: string };
        setBioEn(bio.en || '');
        setBioFr(bio.fr || '');
        setSkills(data.profile.skills || []);
        setSocialLinks(data.profile.socialLinks || []);
        setAvatarUrl(data.profile.avatarUrl || '');
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          occupation,
          bioEn,
          bioFr,
          skills,
          socialLinks,
          avatarUrl: avatarUrl || null,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage('Profile updated successfully!');
      } else {
        setMessage(result.error || 'Failed to update profile');
      }
    } catch (error) {
      setMessage('An error occurred while saving');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const addSocialLink = (platform: string) => {
    if (!socialLinks.find((link) => link.platform === platform)) {
      const platformInfo = SOCIAL_PLATFORMS.find((p) => p.value === platform);
      setSocialLinks([
        ...socialLinks,
        { platform, url: '', icon: platformInfo?.icon || 'Globe' },
      ]);
    }
  };

  const updateSocialLink = (platform: string, url: string) => {
    setSocialLinks(
      socialLinks.map((link) =>
        link.platform === platform ? { ...link, url } : link
      )
    );
  };

  const removeSocialLink = (platform: string) => {
    setSocialLinks(socialLinks.filter((link) => link.platform !== platform));
  };

  if (loading) {
    return <div className="text-center py-12">Loading profile...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
        <p className="text-gray-600 mt-2">Manage your public scholar profile</p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-md ${
            message.includes('success')
              ? 'bg-green-50 text-green-800'
              : 'bg-red-50 text-red-800'
          }`}
        >
          {message}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Your professional information and bio</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="occupation">Current Occupation</Label>
            <Input
              id="occupation"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="e.g., NeuroEngineering Researcher"
            />
          </div>

          <div>
            <Label htmlFor="avatarUrl">Avatar URL (optional)</Label>
            <Input
              id="avatarUrl"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
            />
          </div>

          <div>
            <Label htmlFor="bioEn">Bio (English)</Label>
            <textarea
              id="bioEn"
              value={bioEn}
              onChange={(e) => setBioEn(e.target.value)}
              className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="Write your professional bio in English..."
            />
          </div>

          <div>
            <Label htmlFor="bioFr">Bio (French)</Label>
            <textarea
              id="bioFr"
              value={bioFr}
              onChange={(e) => setBioFr(e.target.value)}
              className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="Écrivez votre biographie professionnelle en français..."
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills</CardTitle>
          <CardDescription>Your areas of expertise</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addSkill()}
              placeholder="Add a skill..."
            />
            <Button type="button" onClick={addSkill}>
              Add
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <div
                key={skill}
                className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm flex items-center gap-2"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="text-primary hover:text-primary/70"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social Links</CardTitle>
          <CardDescription>Connect your online profiles</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {SOCIAL_PLATFORMS.map((platform) => {
              const existingLink = socialLinks.find(
                (link) => link.platform === platform.value
              );

              if (existingLink) {
                return (
                  <div key={platform.value} className="flex gap-2">
                    <Input
                      value={existingLink.url}
                      onChange={(e) =>
                        updateSocialLink(platform.value, e.target.value)
                      }
                      placeholder={`${platform.label} URL`}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => removeSocialLink(platform.value)}
                    >
                      Remove
                    </Button>
                  </div>
                );
              }

              return (
                <Button
                  key={platform.value}
                  type="button"
                  variant="outline"
                  onClick={() => addSocialLink(platform.value)}
                  className="mr-2"
                >
                  Add {platform.label}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          {saving ? 'Saving...' : 'Save Profile'}
        </Button>
      </div>
    </div>
  );
}
