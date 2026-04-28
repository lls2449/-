import { GoogleGenAI } from '@google/genai';
import { Memo } from '../types';
import { formatDate } from './utils';

// Read API key from environment variable (handled by Vite plugin injected config usually)
// Ensure process.env.GEMINI_API_KEY is available during build/runtime
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set');
  }
  return new GoogleGenAI({ apiKey });
};

export const generateSummary = async (memos: Memo[], type: 'week' | 'month', mode: 'simple' | 'detailed', startDateStr?: string, endDateStr?: string) => {
  if (memos.length === 0) {
    return "暂无备忘记录可供总结。";
  }

  const ai = getAiClient();

  const formattedMemos = memos.map(m => {
    let text = `- [创建时间: ${formatDate(m.createdAt)}]`;
    if (m.targetDate) {
      text += ` [目标完成时间: ${new Date(m.targetDate).toLocaleString('zh-CN', {month: 'numeric', day: 'numeric', hour: '2-digit', minute:'2-digit'})}]`;
    }
    text += ` ${m.content} (标签: ${m.tags.join(',')}) (状态: ${m.isCompleted ? '已完成' : '未完成'})`;
    return text;
  }).join('\n');

  const periodText = type === 'week' ? '一周' : '一月';
  const detailLevel = mode === 'simple' ? '极简明了，只抓最核心' : '详尽具体，包含丰富细节';
  
  const timeContext = startDateStr && endDateStr ? `时间范围从 ${startDateStr} 到 ${endDateStr}` : `（${periodText}）`;

  let prompt = `你是专业智能备忘归纳助手，请根据我提供的所有备忘记录（${timeContext}），严格按以下规则生成小结（${detailLevel}）：
1. 自动剔除无效语气词、重复内容、碎片化无关短句；
2. 自动按工作事务、生活日常、待办未完成三大维度分类梳理；
3. 高度凝练精简，不堆砌原文话术，提炼核心事件、关键任务、进展情况；
4. 语言正式简洁、逻辑条理清晰，篇幅适中，适合个人复盘、工作复盘使用；
5. 结尾简要提炼重点总结 + 后续待办提醒，不要多余修饰、不要口语化废话。

`;
  
  if (type === 'week' && mode === 'simple') {
    prompt += `特别注意（周小结-简约版核心要求）：在工作事务中，请务必根据备忘情况讲清楚“对接了哪些部门”、“具体落实了哪些事情”。\n\n`;
  }

  prompt += `以下为备忘原始记录：
${formattedMemos}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview", // Use pro for complex reasoning and summarization
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Failed to generate summary:", error);
    throw new Error("生成小结失败，请稍后重试");
  }
};
