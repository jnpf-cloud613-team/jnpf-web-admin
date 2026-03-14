const userSysField = [
  { id: '@userId', fullName: '当前用户' },
  { id: '@userAndSub', fullName: '当前用户及下属' },
  { id: '@userAndProgeny', fullName: '当前用户及子孙下属' },
];
const orgSysField = [
  { id: '@organizeId', fullName: '当前用户所属组织' },
  { id: '@organizeAndSub', fullName: '当前用户所属组织及子组织' },
  { id: '@organizeAndProgeny', fullName: '当前用户所属组织及子孙组织' },
];
const positionSysField = [
  { id: '@positionId', fullName: '当前用户所属岗位' },
  { id: '@positionAndSub', fullName: '当前用户所属岗位及子岗位' },
  { id: '@positionAndProgeny', fullName: '当前用户所属岗位及子孙岗位' },
];

const globalSysField = [...userSysField, ...orgSysField, ...positionSysField];

export { globalSysField, orgSysField, positionSysField, userSysField };
