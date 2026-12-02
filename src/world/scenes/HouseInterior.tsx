import { useMemo } from 'react';
import * as THREE from 'three';
import EntranceRoom from './EntranceRoom';
import CertificateRoom from './CertificateRoom';
import LaboratoryRoom from './LaboratoryRoom';
import ArchiveRoom from './ArchiveRoom';
import ContactRoom from './ContactRoom';

interface HouseInteriorProps {
  onViewAbout: () => void;
  onSelectCertificate: (id: string) => void;
  onSelectProject: (id: string) => void;
  onSelectPost: (id: string) => void;
  onContact: () => void;
  onExitSwamp: () => void;
}

export default function HouseInterior({
  onViewAbout,
  onSelectCertificate,
  onSelectProject,
  onSelectPost,
  onContact,
  onExitSwamp,
}: HouseInteriorProps) {
  const silhouetteTreeMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#0B1D19' }),
    []
  );

  return (
    <>
      <fogExp2 attach="fog" color="#1B1612" density={0.022} />
      <hemisphereLight args={['#FFE4BA', '#3C2F23', 1.15]} />
      <ambientLight color="#6A513B" intensity={0.5} />
      <directionalLight
        position={[6, 14, 8]}
        color="#FFE0B2"
        intensity={0.35}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={42}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-bias={-0.0005}
      />

      {/* Moonlit exterior window backdrop (no empty black void when looking out windows) */}
      <group position={[0, 0, 0]}>
        <mesh position={[26, 12, -16]}>
          <sphereGeometry args={[2.2, 12, 10]} />
          <meshBasicMaterial color="#CFE6F2" />
        </mesh>
        {[
          [22, 2.5, -12],
          [23, 2.5, -7],
          [20, 2.5, 9],
          [11, 2.5, 11],
          [-4, 2.5, 12],
        ].map(([tx, ty, tz], i) => (
          <mesh key={`ext-sil-${i}`} position={[tx, ty, tz]} material={silhouetteTreeMat}>
            <coneGeometry args={[1.6, 7.5, 6]} />
          </mesh>
        ))}
      </group>

      {/* Connected 5-Room Mansion Interior */}
      <EntranceRoom
        onViewAbout={onViewAbout}
        onSelectCertificate={onSelectCertificate}
        onSelectPost={onSelectPost}
        onExitSwamp={onExitSwamp}
      />
      <CertificateRoom onSelectCertificate={onSelectCertificate} />
      <LaboratoryRoom onSelectProject={onSelectProject} />
      <ArchiveRoom onSelectPost={onSelectPost} />
      <ContactRoom onContact={onContact} />
    </>
  );
}
