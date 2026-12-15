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
