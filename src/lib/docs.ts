const mdModules = import.meta.glob('../../docs/**/*.md', {
  query: '?raw',
  import: 'default',
});

const pathToGlobKey: Record<string, string> = {};
const contentCache: Record<string, string> = {};

for (const key of Object.keys(mdModules)) {
  const rel = key.replace('../../docs/', '').replace(/\.md$/, '');
  const parts = rel.split('/');
  let routePath: string;

  if (parts[0] === 'DSA_with_Python') {
    routePath = '/docs/dsa-python/' + parts.slice(1).join('/');
  } else if (parts[0] === 'Backend_with_python' && parts[1] === 'docs') {
    routePath = '/docs/python-backend/' + parts.slice(2).join('/');
  } else if (parts[0] === 'Backend_with_Nodejs' && parts[1] === 'docs') {
    routePath = '/docs/node-backend/' + parts.slice(2).join('/');
  } else continue;

  pathToGlobKey[routePath] = key;
}

export async function loadMarkdownContent(path: string): Promise<string> {
  if (contentCache[path]) return contentCache[path];
  const globKey = pathToGlobKey[path];
  if (!globKey) throw new Error(`No markdown for: ${path}`);
  const loader = mdModules[globKey];
  const content = (await loader()) as string;
  contentCache[path] = content;
  return content;
}

export function hasMarkdown(path: string): boolean {
  return path in pathToGlobKey;
}

export interface NavFile {
  path: string;
  title: string;
  order: number;
  category: string;
}

export interface NavFolder {
  name: string;
  title: string;
  order: number;
  files: NavFile[];
}

export interface NavCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  path: string;
  folders: NavFolder[];
  totalFiles: number;
  color: string;
}

export interface SearchResult {
  file: NavFile;
  score: number;
}

function parseOrder(name: string): number {
  const m = name.match(/^(\d+)/);
  return m ? parseInt(m[1]) : 999;
}

function parseTitle(name: string): string {
  return name.replace(/^\d+-/, '').replace(/\.md$/, '').split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

let _categories: NavCategory[] | null = null;

export function getCategories(): NavCategory[] {
  if (_categories) return _categories;

  const catDefs: Record<string, Omit<NavCategory, 'folders' | 'totalFiles'>> = {
    'python-backend': {
      id: 'python-backend', name: 'Python Backend', icon: '🐍', color: '#3b82f6',
      description: 'Complete Python Backend Development Roadmap',
      path: '/docs/python-backend',
    },
    'node-backend': {
      id: 'node-backend', name: 'Node.js Backend', icon: '🟢', color: '#22c55e',
      description: 'Node.js Backend Development Roadmap',
      path: '/docs/node-backend',
    },
    'dsa-python': {
      id: 'dsa-python', name: 'DSA with Python', icon: '🧮', color: '#a855f7',
      description: 'Data Structures & Algorithms with Python',
      path: '/docs/dsa-python',
    },
  };

  const folderMap: Record<string, Record<string, NavFolder>> = {
    'python-backend': {}, 'node-backend': {}, 'dsa-python': {},
  };

  for (const routePath of Object.keys(pathToGlobKey)) {
    const segs = routePath.split('/').filter(Boolean);
    if (segs.length < 3) continue;
    const catId = segs[1];
    if (!catDefs[catId]) continue;

    let folderName: string;
    let fileName: string;

    if (segs.length === 3) {
      folderName = '_root';
      fileName = segs[2];
    } else {
      folderName = segs[2];
      fileName = segs.slice(3).join('/');
    }

    if (!folderMap[catId][folderName]) {
      folderMap[catId][folderName] = {
        name: folderName, title: parseTitle(folderName),
        order: parseOrder(folderName), files: [],
      };
    }

    const isReadme = fileName === 'README';
    folderMap[catId][folderName].files.push({
      path: routePath, title: isReadme ? 'Overview' : parseTitle(fileName),
      order: isReadme ? 0 : parseOrder(fileName), category: catId,
    });
  }

  _categories = Object.entries(catDefs).map(([id, def]) => {
    const folders = Object.values(folderMap[id])
      .sort((a, b) => a.order - b.order)
      .map(f => ({ ...f, files: f.files.sort((a, b) => a.order - b.order) }));
    return { ...def, folders, totalFiles: folders.reduce((s, f) => s + f.files.length, 0) };
  });

  return _categories;
}

export function getCategory(id: string): NavCategory | undefined {
  return getCategories().find(c => c.id === id);
}

export function getAllFiles(): NavFile[] {
  return getCategories().flatMap(c => c.folders.flatMap(f => f.files));
}

export function findFileByPath(path: string): NavFile | null {
  for (const cat of getCategories()) {
    for (const folder of cat.folders) {
      const file = folder.files.find(f => f.path === path);
      if (file) return file;
    }
  }
  return null;
}

export function getAdjacentFiles(path: string) {
  const all = getAllFiles();
  const i = all.findIndex(f => f.path === path);
  return { prev: i > 0 ? all[i - 1] : undefined, next: i < all.length - 1 ? all[i + 1] : undefined };
}

export function getTotalDocs(): number {
  return getAllFiles().length;
}
