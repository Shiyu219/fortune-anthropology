import type { Scene } from '../data/scenes';

export interface ChatFortuneRequest {
  wish: string;
  sceneTitle?: string;
  guaName?: string;
  timestamp?: string;
}

export interface ChatFortuneResponse {
  qianWen: string;
  caishenAdvice: string;
  actionAdvice: string;
}

export interface SceneCopyResponse {
  promptText: string;
  actionLabel: string;
  wishPlaceholder: string;
  successText: string;
}

export class ChatApiError extends Error {
  status?: number;
  detail?: unknown;

  constructor(message: string, status?: number, detail?: unknown) {
    super(message);
    this.name = 'ChatApiError';
    this.status = status;
    this.detail = detail;
  }
}

async function postChat<T>(body: Record<string, unknown>): Promise<T> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const rawText = await response.text();
  let data: T & { error?: string; detail?: unknown };

  try {
    data = JSON.parse(rawText) as T & { error?: string; detail?: unknown };
  } catch {
    console.error('[frontend] /api/chat 响应非 JSON', {
      status: response.status,
      body: rawText,
    });
    throw new ChatApiError(
      `接口返回异常（HTTP ${response.status}），请确认已运行 npm run server`,
      response.status,
      rawText,
    );
  }

  if (!response.ok) {
    const message =
      typeof data.error === 'string'
        ? data.error
        : `请求失败（HTTP ${response.status}）`;
    throw new ChatApiError(message, response.status, data.detail);
  }

  return data;
}

/** 请求 scene-copy 文案（进入场景后调用一次） */
export async function sendSceneCopyRequest(scene: Scene): Promise<SceneCopyResponse> {
  console.log('[frontend] 正在发出 POST /api/chat (scene-copy)', {
    sceneId: scene.id,
    sceneTitle: scene.title,
  });

  const data = await postChat<SceneCopyResponse>({
    stage: 'scene-copy',
    sceneId: scene.id,
    sceneTitle: scene.title,
    sceneExplanation: scene.explanation,
    aiPromptSeed: scene.aiPromptSeed,
  });

  console.log('[frontend] scene-copy result', data);
  return data;
}

export async function fetchFortuneAdvice(
  params: ChatFortuneRequest,
): Promise<ChatFortuneResponse> {
  console.log('[frontend] 正在发出 POST /api/chat (revelation)', params);

  const data = await postChat<ChatFortuneResponse>({
    stage: 'revelation',
    wish: params.wish,
    sceneTitle: params.sceneTitle,
    guaName: params.guaName,
    timestamp: params.timestamp ?? new Date().toISOString(),
  });

  console.log('[frontend] revelation 响应', data);
  return {
    qianWen: data.qianWen,
    caishenAdvice: data.caishenAdvice,
    actionAdvice: data.actionAdvice,
  };
}
