import fs from 'node:fs';

const requireThat = (ok, msg) => { if (!ok) throw new Error('Publishing Engine: '+msg); };
const nonempty = s => typeof s === 'string' && s.trim().length > 0;
const https = s => { try { const u = new URL(s); return u.protocol === 'https:' && !u.username && !u.password; } catch { return false; } };
const date = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
export function validateIssues(data, {slugs=[],dates=[],numbers=[]}={}) {
  requireThat(Array.isArray(data), 'published-issues.json must be an array');
  const used=new Set(slugs), days=new Set(dates), nums=new Set(numbers);
  for(const n of data){
    requireThat(n && n.status==='approved' && nonempty(n.approvedBy) && date(n.approvedOn), 'each issue needs explicit human approval');
    requireThat(Number.isInteger(n.number) && n.number>=10 && !nums.has(n.number), 'duplicate or invalid issue number');
    requireThat(date(n.date) && !days.has(n.date) && n.date >= '2026-12-05', 'duplicate or invalid issue date');
    nums.add(n.number); days.add(n.date);
    requireThat(nonempty(n.title)&&nonempty(n.intro)&&nonempty(n.description), 'missing issue metadata');
    requireThat(https(n.cover?.url)&&nonempty(n.cover?.alt)&&nonempty(n.cover?.credit)&&https(n.cover?.source)&&n.cover?.rights==='cleared', 'missing cleared cover');
    requireThat(Array.isArray(n.stories)&&n.stories.length>=3, 'at least three verified stories required');
    for(const p of n.stories){
      requireThat(p && typeof p.slug==='string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)&&!used.has(p.slug), 'duplicate or invalid slug: '+p?.slug);
      used.add(p.slug);
      requireThat(['Marketingas','Technologijos','AI','Verslas'].includes(p.category)&&typeof p.bonus==='boolean', 'invalid category/bonus: '+p.slug);
      requireThat([p.title,p.summary,p.take].every(nonempty)&&Array.isArray(p.paragraphs)&&p.paragraphs.length&&p.paragraphs.every(nonempty), 'missing story content: '+p.slug);
      requireThat(Array.isArray(p.sources)&&p.sources.length&&p.sources.every(s=>https(s.url)&&nonempty(s.label)), 'missing verified sources: '+p.slug);
      requireThat(p.factCheck==='verified', 'fact check missing: '+p.slug);
      if(p.image)requireThat(https(p.image.url)&&https(p.image.source)&&nonempty(p.image.alt)&&nonempty(p.image.credit)&&p.image.rights==='cleared', 'image rights or caption unresolved: '+p.slug);
      const checkVideo=v=>requireThat(['youtube','vimeo'].includes(v.platform)&&((v.platform==='youtube'&&/^[a-zA-Z0-9_-]{11}$/.test(v.id))||(v.platform==='vimeo'&&/^\d+$/.test(v.id)))&&https(v.url)&&nonempty(v.title)&&v.rights==='official-embed', 'invalid video: '+p.slug);
      if(p.video)checkVideo(p.video);
      if(p.extraVideos!==undefined){requireThat(Array.isArray(p.extraVideos),'invalid extraVideos: '+p.slug);p.extraVideos.forEach(checkVideo);}
      if(p.inlineVideos!==undefined){requireThat(Array.isArray(p.inlineVideos),'invalid inlineVideos: '+p.slug);for(const m of p.inlineVideos){requireThat(Number.isInteger(m.after)&&m.after>=0&&m.after<p.paragraphs.length&&m.video,'invalid inline video position: '+p.slug);checkVideo(m.video);}}
      if(p.subheads!==undefined){requireThat(Array.isArray(p.subheads),'invalid subheads: '+p.slug);for(const h of p.subheads)requireThat(Number.isInteger(h.before)&&h.before>=0&&h.before<p.paragraphs.length&&nonempty(h.title),'invalid subheading: '+p.slug);}
      if(p.inlineImageAfter!==undefined)requireThat(p.image&&Number.isInteger(p.inlineImageAfter)&&p.inlineImageAfter>=0&&p.inlineImageAfter<p.paragraphs.length,'invalid inline image position: '+p.slug);
      if(p.mediaGallery!==undefined){requireThat(Array.isArray(p.mediaGallery)&&p.mediaGallery.length>0,'invalid gallery: '+p.slug);for(const m of p.mediaGallery)requireThat(https(m.url)&&https(m.source)&&nonempty(m.alt)&&nonempty(m.credit)&&['cleared','source-attributed'].includes(m.rights),'gallery source/credit missing: '+p.slug);}
      if(p.galleryAfter!==undefined)requireThat(p.mediaGallery?.length&&Number.isInteger(p.galleryAfter)&&p.galleryAfter>=0&&p.galleryAfter<p.paragraphs.length,'invalid gallery position: '+p.slug);
      if(p.socialEmbeds!==undefined){requireThat(Array.isArray(p.socialEmbeds),'invalid social embeds: '+p.slug);for(const m of p.socialEmbeds)requireThat(m.platform==='instagram'&&/^[a-zA-Z0-9_-]+$/.test(m.id)&&m.url==='https://www.instagram.com/p/'+m.id+'/'&&nonempty(m.title)&&Number.isInteger(m.after)&&m.after>=0&&m.after<p.paragraphs.length,'invalid social embed: '+p.slug);}
      requireThat(p.image || p.mediaGallery?.length || p.socialEmbeds?.length || p.video || p.extraVideos?.length || p.inlineVideos?.length || nonempty(p.visualException), 'visual or documented exception required: '+p.slug);
    }
  }
  return [...data].sort((a,b)=>b.date.localeCompare(a.date)||b.number-a.number);
}
export function loadPublishedIssues(existing, filename='content/published-issues.json'){
  return validateIssues(fs.existsSync(filename)?JSON.parse(fs.readFileSync(filename,'utf8')):[],existing);
}

