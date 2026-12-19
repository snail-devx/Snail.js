/**
 * 基础事件实体
 *  1、把一些常用事件，封装为原子结构，方便复用
 *  2、不强制必须复用，根据自身情况
 */

/**
 * 事件：点击
 */
export type ClickEvents = {
    /**
     * 单击事件
     * @param evt 事件对象
     */
    click: [evt?: MouseEvent | TouchEvent | PointerEvent];
}

/**
 * 事件：组件准备好了
 * - 发送 ready 事件，并将自己的一些操作方法暴露出去
 */
export type ReadyEvents<Handle = void> = {
    /**
     * 组件准备好了
     * @param handle 组件暴露的操作句柄
     */
    ready: [handle?: Handle];
}
/**
 * 事件：发生错误了
 */
export type ErrorEvents = {
    /**
     * 发生错误了
     * @param message 错误信息
     * @param ex 异常对象
     */
    error: [message: string, ex?: Error];
}
/**
 * 事件：成功了
 */
export type SuccessEvents<T> = {
    /**
     * 成功了
     * @param result 成功时的结果
     */
    success: [result?: T];
}

/**
 * 事件：值改变
 * - 描述值的改变过程，新值是什么，改变前的旧值是什么
 */
export type ChangeEvents<T> = {
    /**
     * 值改变；约束新旧值
     * @param newValue 新值
     * @param oldValue 旧值
     */
    change: [newValue: T, oldValue?: T];
}
/**
 * 事件：移动
 * - 可描述数据索引位置变化
 * - 可用于数组元素拖动排序，调整位置等逻辑
 */
export type MoveEvents = {
    /**
     * 移动事件
     * @param fromIndex 从哪个索引位置开始移动
     * @param toIndex 移动到的索引位置
     */
    move: [fromIndex: number, toIndex: number];
}

/**
 * 事件：删除数据
 * - 描述要删除的具体数据
 */
export type DeleteEvents<T> = {
    /**
     * 删除事件
     * @param value 要删除的数据
     */
    delete: [value?: T];
}
/**
 * 事件：关闭
 */
export type CloseEvents = {
    /**
     * 关闭事件
     */
    close: [];
}