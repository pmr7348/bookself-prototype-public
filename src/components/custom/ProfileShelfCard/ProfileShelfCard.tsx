import { Avatar, Text } from "@seed-design/react";
import { useEffect, useState } from "react";
import art from "../../../../public/assets/2d-claude/my--profile-shelf.svg?raw";
import artEmpty from "../../../../public/assets/2d-claude/my--profile-shelf-empty.svg?raw";
import { DECORATIVE } from "../../../lib/decorative";
import { motionOff } from "../../../lib/hooks";
import "./ProfileShelfCard.css";

type Props = {
  name: string;
  /** 연동 계정 한 줄(content.json 문구를 채운 값) */
  provider: string;
  avatarUrl?: string | null;
  /** 서재 0권 — 빈 선반 + 점선 자리 변형 그림(rv-107) */
  empty?: boolean;
  /** 그림 등장 모션을 건너뜀 — 기본은 ?state= 주소 · 움직임 줄이기 · 이미 한 번 본 방문 */
  skipMotion?: boolean;
};

// 이 세션에서 그림 등장을 한 번 보였는가 — 다시 방문하면 완성된 모습으로
let artSeen = false;

/** 프로필 면(정보 · 테두리 없음) + 오른쪽 아래 2D 책장 그림(장식) — 그림 세 무리가 차례로 올라온다 */
export function ProfileShelfCard({ name, provider, avatarUrl, empty = false, skipMotion }: Props) {
  const [still] = useState(() => skipMotion ?? (motionOff() || artSeen));
  useEffect(() => {
    if (!still) artSeen = true;
  }, [still]);
  return (
    <section className="profile-card" data-testid="profile-card" data-empty={empty ? "" : undefined}>
      <div className="profile-card__face">
        <div className="profile-card__head">
          <Avatar.Root size="48" className="profile-card__avatar">
            {avatarUrl && <Avatar.Image src={avatarUrl} {...DECORATIVE} />}
            <Avatar.Fallback>{name.slice(0, 1)}</Avatar.Fallback>
          </Avatar.Root>
          <div className="profile-card__who">
            <Text as="p" className="profile-card__name" textStyle="t6Bold" color="fg.neutral" data-testid="profile-name">
              {name}
            </Text>
            <Text as="p" className="profile-card__provider" textStyle="t3Regular" color="fg.neutralMuted">
              {provider}
            </Text>
          </div>
        </div>
        <span className="profile-card__art" data-still={still ? "" : undefined} aria-hidden="true" data-testid="profile-shelf-art" dangerouslySetInnerHTML={{ __html: empty ? artEmpty : art }} />
      </div>
    </section>
  );
}
