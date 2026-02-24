'use client';

import { AudienceData } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface AudienceDemographicsProps {
  audienceData: AudienceData;
}

/**
 * 受眾輪廓顯示元件
 * 顯示性別分布（圓餅圖）和年齡分布（長條圖）
 */
export function AudienceDemographics({
  audienceData,
}: AudienceDemographicsProps) {
  const genderRatio = audienceData.gender_ratio;
  const ageDistribution = audienceData.age_distribution;

  // 計算性別百分比
  const getGenderPercentages = () => {
    if (!genderRatio) return null;
    
    const total =
      (genderRatio.male || 0) +
      (genderRatio.female || 0) +
      (genderRatio.other || 0);
    
    if (total === 0) return null;

    return {
      male: ((genderRatio.male || 0) / total) * 100,
      female: ((genderRatio.female || 0) / total) * 100,
      other: ((genderRatio.other || 0) / total) * 100,
    };
  };

  const genderPercentages = getGenderPercentages();

  return (
    <div className="space-y-6">
      {/* 性別分布 - 男女百分比 Bar 條 */}
      {genderPercentages && (genderPercentages.male > 0 || genderPercentages.female > 0 || genderPercentages.other > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">性別分布</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex w-full rounded-lg overflow-hidden bg-slate-100 h-8">
              {genderPercentages.female > 0 && (
                <div
                  className="bg-pink-500 flex items-center justify-center text-xs font-medium text-white transition-all"
                  style={{ width: `${genderPercentages.female}%` }}
                  title={`女性 ${genderPercentages.female.toFixed(1)}%`}
                >
                  {genderPercentages.female >= 15 ? `女 ${genderPercentages.female.toFixed(0)}%` : ''}
                </div>
              )}
              {genderPercentages.male > 0 && (
                <div
                  className="bg-blue-500 flex items-center justify-center text-xs font-medium text-white transition-all"
                  style={{ width: `${genderPercentages.male}%` }}
                  title={`男性 ${genderPercentages.male.toFixed(1)}%`}
                >
                  {genderPercentages.male >= 15 ? `男 ${genderPercentages.male.toFixed(0)}%` : ''}
                </div>
              )}
              {genderPercentages.other > 0 && (
                <div
                  className="bg-slate-400 flex items-center justify-center text-xs font-medium text-white transition-all"
                  style={{ width: `${genderPercentages.other}%` }}
                  title={`其他 ${genderPercentages.other.toFixed(1)}%`}
                >
                  {genderPercentages.other >= 15 ? `${genderPercentages.other.toFixed(0)}%` : ''}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              {genderPercentages.female > 0 && (
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-pink-500" /> 女性 {genderPercentages.female.toFixed(1)}%
                </span>
              )}
              {genderPercentages.male > 0 && (
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-blue-500" /> 男性 {genderPercentages.male.toFixed(1)}%
                </span>
              )}
              {genderPercentages.other > 0 && (
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-slate-400" /> 其他 {genderPercentages.other.toFixed(1)}%
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 年齡分布 - 長條圖 */}
      {ageDistribution && Object.keys(ageDistribution).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">年齡分布</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(ageDistribution)
                .sort(([a], [b]) => {
                  const aStart = parseInt(a.split('-')[0]);
                  const bStart = parseInt(b.split('-')[0]);
                  return aStart - bStart;
                })
                .map(([ageRange, percentage]) => (
                  <div key={ageRange} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{ageRange} 歲</span>
                      <span className="font-medium">{percentage}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3">
                      <div
                        className="bg-primary h-3 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!genderPercentages && !ageDistribution && (
        <div className="text-sm text-muted-foreground text-center py-4">
          受眾資料未提供
        </div>
      )}
    </div>
  );
}
