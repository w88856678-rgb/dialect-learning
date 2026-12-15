// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

afterEach(()=>{ cleanup(); vi.restoreAllMocks(); });
const go=(text:string)=>fireEvent.click(screen.getByText(text));
it('prevents publishing a stale subject and leaves the current answer intact on cancel',()=>{
 render(<App/>);
 go("祖辈讲述");go("使用虚构示例");go("交给孩子");go("填写示例");
 const original=(screen.getByLabelText("我的回答") as HTMLTextAreaElement).value;
 expect(original).toBeTruthy();
 go("教师备课");
 fireEvent.change(screen.getAllByRole('combobox')[1],{target:{value:"数学"}});
 expect((screen.getByText('确认并进入家庭环节').closest('button') as HTMLButtonElement).disabled).toBe(true);
 vi.spyOn(window,'confirm').mockReturnValue(false);
 go('更新共学任务');go("孩子共学");
 expect((screen.getByLabelText("我的回答") as HTMLTextAreaElement).value).toBe(original);
});

it('keeps teacher notes when reselecting the same example or cancelling a story change',()=>{
 render(<App/>);go('祖辈讲述');go('使用虚构示例');go('交给孩子');
 fireEvent.change(screen.getByLabelText('我的回答'),{target:{value:'沿河散步。'}});
 go('教学反馈');
 fireEvent.change(screen.getByLabelText('教师建议'),{target:{value:'描述沿途风景。'}});
 go('祖辈讲述');go('使用虚构示例');
 const confirm=vi.spyOn(window,'confirm').mockReturnValue(false);
 fireEvent.change(document.getElementById('family')!,{target:{value:'不同的故事'}});
 expect(confirm).toHaveBeenCalledOnce();go('交给孩子');
 expect(screen.getByText(/描述沿途风景/)).toBeTruthy();
 expect(screen.getByDisplayValue('沿河散步。')).toBeTruthy();
});

it('shows the previous answer only after review and clears it when a new round starts',()=>{
 render(<App/>); go('孩子共学');
 const edit=(label:string,value:string)=>fireEvent.change(screen.getByLabelText(label),{target:{value}});
 edit('我的回答','第一版。');go('教学反馈');edit('教师建议','补全。');go('返回修改');
 edit('我的回答','第二版。');go('教学反馈');
 go('对照上次复核的回答');
 expect(screen.getByText('第一版。')).toBeTruthy();
 expect(screen.getByText('第二版。')).toBeTruthy();
 go('清空本轮练习');go('教学反馈');
 expect(screen.queryByText('第一版。')).toBeNull();
 expect(screen.queryByText('第二版。')).toBeNull();
 expect(screen.queryByDisplayValue('补全。')).toBeNull();
});
it('moves focus to the heading and marks exactly one current step after navigation',()=>{
 render(<App/>);go('祖辈讲述');
 expect(document.activeElement).toBe(screen.getByRole('heading',{level:1}));
 expect(document.querySelectorAll('[aria-current="step"]')).toHaveLength(1);
 go('下一步');
 expect(screen.getByRole('button',{current:'step'}).textContent).toContain('孩子共学');
});

it('confirmed subject changes remove the previous story, revision and teacher notes without a microphone',()=>{
 const mic=vi.fn();
 const initial=Object.getOwnPropertyDescriptor(navigator,'mediaDevices');
 Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:mic}});
 try {
   render(<App/>);go('祖辈讲述');go('使用虚构示例');go('交给孩子');go('填写示例');go('按量规检查');go('请老师复核');
   fireEvent.change(screen.getByLabelText('教师建议'),{target:{value:'继续写。'}});
   go('返回修改');go('教师备课');
   fireEvent.change(screen.getAllByRole('combobox')[1],{target:{value:'数学'}});
   vi.spyOn(window,'confirm').mockReturnValue(true);go('更新共学任务');go('确认并进入家庭环节');
   expect((document.getElementById('family') as HTMLTextAreaElement).value).toBe('');
   go('使用虚构示例');go('交给孩子');expect(screen.queryByDisplayValue('继续写。')).toBeNull();
   expect((screen.getByLabelText('我的回答') as HTMLTextAreaElement).value).toBe('');
   go('填写示例');go('按量规检查');go('请老师复核');
   expect(screen.queryByText('对照上次复核的回答')).toBeNull();
   expect((screen.getByLabelText('教师建议') as HTMLTextAreaElement).value).toBe('');
   expect(mic).not.toHaveBeenCalled();
 } finally{
   if(initial)Object.defineProperty(navigator,'mediaDevices',initial);
   else Reflect.deleteProperty(navigator,'mediaDevices');
 }
});
