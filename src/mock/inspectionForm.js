/**
 * 模拟接口：河北省地表水水质自动监测站运行保障及日常维护检查评分表（第一部分）
 * 实际项目替换为 axios/fetch 请求即可
 */
export function fetchInspectionFormMock() {
  return Promise.resolve({
    title: '河北省地表水水质自动监测站运行保障及日常维护检查评分表',
    header: [
      {
        key: 'location',
        label: '站点所在地',
        value: '河北省廊坊市大城县',
        placeholder: '请输入站点所在地',
      },
      {
        key: 'stationName',
        label: '站点名称',
        value: '小王庄',
        placeholder: '请输入站点名称',
      },
      {
        key: 'inspectDate',
        label: '现场检查日期',
        value: '2023-10-27',
        inputType: 'date',
      },
    ],
    sectionTitle: '第一部分：原则性问题、基础保障及固定资产的检查',
    rows: [
      {
        rowId: 'r1',
        itemLabel: '运维单位原则性问题',
        itemRowspan: 1,
        showItemCell: true,
        pointsLabel: '弄虚作假',
        options: [
          { optionId: 'r1_o1', label: '伪造监测数据或指使篡改、伪造监测数据' },
          { optionId: 'r1_o2', label: '参数设置与备案、验收不一致且未按规定变更' },
          { optionId: 'r1_o3', label: '擅自更换仪器设备关键部件或改变系统配置' },
          { optionId: 'r1_o4', label: '干扰采样系统、预处理或分析过程' },
          { optionId: 'r1_o5', label: '向监管部门提供虚假材料或隐瞒真实情况' },
          { optionId: 'r1_o6', label: '其他弄虚作假情形' },
          { optionId: 'r1_o7', label: '无上述问题（勾选表示经检查无此项）' },
        ],
      },
      {
        rowId: 'r2',
        itemLabel: '地方原则性问题',
        itemRowspan: 1,
        showItemCell: true,
        pointsLabel: '人为干扰防范情况',
        options: [
          { optionId: 'r2_o1', label: '指使或参与伪造、篡改监测数据' },
          { optionId: 'r2_o2', label: '人为干扰采样设施或监测环境' },
          { optionId: 'r2_o3', label: '擅自改变河流、湖泊等水体状态影响监测' },
          { optionId: 'r2_o4', label: '向水体违规投加药剂、试剂等' },
          { optionId: 'r2_o5', label: '无上述问题（勾选表示经检查无此项）' },
        ],
      },
      {
        rowId: 'r3',
        itemLabel: '地方基础保障问题',
        itemRowspan: 2,
        showItemCell: true,
        pointsLabel: '水站运行基础条件保障问题及落实情况',
        options: [
          { optionId: 'r3_o1', label: '采水构筑物、采水管路等问题' },
          { optionId: 'r3_o2', label: '水、电等供应保障问题' },
          { optionId: 'r3_o3', label: '其他基础保障条件问题' },
        ],
      },
      {
        rowId: 'r4',
        itemLabel: '',
        itemRowspan: 0,
        showItemCell: false,
        pointsLabel: '交办单事项完成情况',
        options: [],
        remarksOnly: true,
      },
      {
        rowId: 'r5',
        itemLabel: '固定资产情况',
        itemRowspan: 1,
        showItemCell: true,
        pointsLabel: '站房及附属设施、水站仪器设备情况',
        options: [],
        remarksOnly: true,
      },
    ],
    answers: {},
  }).then((data) => {
    const answers = {}
    data.rows.forEach((row) => {
      row.options.forEach((opt) => {
        answers[opt.optionId] = false
      })
      answers[`${row.rowId}_remarks`] = ''
    })
    return { ...data, answers }
  })
}
