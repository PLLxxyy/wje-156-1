import React, { useState, useEffect } from 'react';
import { updateShiftTimes } from '../api';
import { SHIFT_SHORT, ShiftTimes } from '../types';
import { useShiftTimes } from '../context/ShiftTimesContext';

interface Props {
  showToast: (msg: string, type?: string) => void;
}

export default function ShiftTimesPage({ showToast }: Props) {
  const [editing, setEditing] = useState<ShiftTimes | null>(null);
  const [saving, setSaving] = useState(false);
  const { shiftTimes, loading, refreshShiftTimes } = useShiftTimes();

  useEffect(() => {
    if (shiftTimes && !editing) {
      setEditing(shiftTimes);
    }
  }, [shiftTimes, editing]);

  const handleChange = (shift: 'morning' | 'afternoon' | 'night', field: 'start' | 'end', value: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      [shift]: {
        ...editing[shift],
        [field]: value,
      },
    });
  };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const result = await updateShiftTimes(editing);
      setEditing(result.data as ShiftTimes);
      await refreshShiftTimes();
      showToast('班次时间更新成功');
    } catch (err: any) {
      showToast(err.message || '更新失败', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (shiftTimes) {
      setEditing(shiftTimes);
    }
  };

  const hasChanges = shiftTimes && editing && (
    shiftTimes.morning.start !== editing.morning.start ||
    shiftTimes.morning.end !== editing.morning.end ||
    shiftTimes.afternoon.start !== editing.afternoon.start ||
    shiftTimes.afternoon.end !== editing.afternoon.end ||
    shiftTimes.night.start !== editing.night.start ||
    shiftTimes.night.end !== editing.night.end
  );

  if (loading) {
    return <div className="loading"><div className="spinner" /></div>;
  }

  if (!editing || !shiftTimes) {
    return <div className="card"><div className="empty-state">暂无数据</div></div>;
  }

  const shiftList: Array<{ key: 'morning' | 'afternoon' | 'night'; label: string; color: string }> = [
    { key: 'morning', label: SHIFT_SHORT.morning, color: '#ff9800' },
    { key: 'afternoon', label: SHIFT_SHORT.afternoon, color: '#2196f3' },
    { key: 'night', label: SHIFT_SHORT.night, color: '#673ab7' },
  ];

  return (
    <div>
      <div className="card">
        <div className="card-title">班次时段配置</div>
        <p style={{ color: '#666', fontSize: 14, marginBottom: 20 }}>
          设置各班次的开始和结束时间，修改后将影响签到签退的迟到/早退判定。
        </p>

        <div style={{ display: 'grid', gap: 16 }}>
          {shiftList.map(({ key, label, color }) => (
            <div
              key={key}
              style={{
                padding: 16,
                border: '1px solid #e0e0e0',
                borderRadius: 8,
                backgroundColor: '#fafafa',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: color,
                    marginRight: 8,
                  }}
                />
                <span style={{ fontWeight: 600, fontSize: 15 }}>{label}</span>
              </div>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 13, color: '#666', marginBottom: 6 }}>
                    开始时间
                  </label>
                  <input
                    type="time"
                    value={editing[key].start}
                    onChange={(e) => handleChange(key, 'start', e.target.value)}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                </div>
                <div style={{ fontSize: 20, color: '#999', paddingTop: 20 }}>—</div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 13, color: '#666', marginBottom: 6 }}>
                    结束时间
                  </label>
                  <input
                    type="time"
                    value={editing[key].end}
                    onChange={(e) => handleChange(key, 'end', e.target.value)}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={!hasChanges || saving}
          >
            重置
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!hasChanges || saving}
          >
            {saving ? '保存中...' : '保存修改'}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title">说明</div>
        <ul style={{ color: '#666', fontSize: 14, lineHeight: 1.8, paddingLeft: 20 }}>
          <li>签到时间晚于班次开始时间，记为迟到</li>
          <li>签退时间早于班次结束时间，记为早退</li>
          <li>跨午夜的班次（如晚班）会自动处理时间比较逻辑</li>
          <li>修改保存后立即生效，所有考勤记录将按新标准重新判定</li>
        </ul>
      </div>
    </div>
  );
}
