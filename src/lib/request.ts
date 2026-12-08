/*
 * @Author: qinhao 447519276@qq.com
 * @Date: 2026-12-02 14:36:59
 * @LastEditors: qinhao 447519276@qq.com
 * @LastEditTime: 2026-12-02 14:39:11
 * @FilePath: \service-agent\src\lib\request.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
const request = async <T>(url: string, options?: RequestInit): Promise<T> => {
    const res = await fetch(url, options);
    if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
    }
    return res.json() as Promise<T>;
};
export default request;
