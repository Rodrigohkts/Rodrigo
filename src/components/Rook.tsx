import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Mesh, Vector3, Euler } from 'three';
import { Text } from '@react-three/drei';

const partsData = [
    { id: 'base', type: 'cylinder', args: [1.5, 1.8, 0.5, 32], pos: [0, 0.25, 0], rot: [0, 0, 0] },
    { id: 'baseCollar', type: 'cylinder', args: [1.3, 1.5, 0.5, 32], pos: [0, 0.75, 0], rot: [0, 0, 0] },
    { id: 'body', type: 'cylinder', args: [1, 1.3, 4, 32], pos: [0, 3, 0], rot: [0, 0, 0] },
    { id: 'topCollar', type: 'cylinder', args: [1.4, 1, 0.5, 32], pos: [0, 5.25, 0], rot: [0, 0, 0] },
    { id: 'topBase', type: 'cylinder', args: [1.5, 1.4, 0.5, 32], pos: [0, 5.75, 0], rot: [0, 0, 0] },
];

for (let i = 0; i < 6; i++) {
    partsData.push({
        id: `battlement_${i}`,
        type: 'box',
        args: [0.8, 0.5, 0.4],
        pos: [
            Math.cos((i * Math.PI) / 3) * 1.2,
            6.25,
            Math.sin((i * Math.PI) / 3) * 1.2,
        ],
        rot: [0, -(i * Math.PI) / 3, 0]
    });
}

export function Rook(props: any) {
    const { isConfirmed, ...restProps } = props;
    const groupRef = useRef<Group>(null);
    const meshesRef = useRef<(Mesh | null)[]>([]);
    const [hovered, setHover] = useState(false);
    const [broken, setBroken] = useState(isConfirmed || false);

    // Update broken state based on props
    useEffect(() => {
        if (isConfirmed) {
            setBroken(true);
            setHover(false);
        }
    }, [isConfirmed]);

    // Disable hover-cursor when it is broken
    // useCursor pointer logic handled by CSS in App.tsx now 

    const physics = useMemo(() => {
        const center = new Vector3(0, 3, 0);
        return partsData.map((part) => {
            const pos = new Vector3(...part.pos);
            const dir = pos.clone().sub(center).normalize();
            if (dir.lengthSq() === 0) dir.set(0, 1, 0);

            return {
                velocity: dir.multiplyScalar(Math.random() * 6 + 3).add(new Vector3(0, Math.random() * 8 + 4, 0)),
                angularVelocity: new Euler(
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10
                ),
                position: pos,
                rotation: new Euler(...part.rot)
            };
        });
    }, [broken]);

    useFrame((state, delta) => {
        if (!broken && groupRef.current) {
            // Animação suave de flutuação e rotação
            groupRef.current.rotation.y += delta * (hovered ? 0.5 : 0.1);
            groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.1;
        }

        if (broken) {
            meshesRef.current.forEach((mesh, i) => {
                if (!mesh) return;
                const phys = physics[i];

                // Aplica gravidade
                phys.velocity.y -= 30 * delta;

                // Colisão com o chão
                const floorY = partIsBase(partsData[i].id) ? 0.25 : 0.1;
                if (phys.position.y < floorY) {
                    phys.position.y = floorY;
                    phys.velocity.y *= -0.3; // quique
                    phys.velocity.x *= 0.92; // atrito
                    phys.velocity.z *= 0.92;
                    phys.angularVelocity.x *= 0.9;
                    phys.angularVelocity.y *= 0.9;
                    phys.angularVelocity.z *= 0.9;
                }

                // Atualiza posição e rotação
                phys.position.addScaledVector(phys.velocity, delta);
                phys.rotation.x += phys.angularVelocity.x * delta;
                phys.rotation.y += phys.angularVelocity.y * delta;
                phys.rotation.z += phys.angularVelocity.z * delta;

                mesh.position.copy(phys.position);
                mesh.rotation.copy(phys.rotation);
            });
        }
    });

    const partIsBase = (id: string) => id === 'base';

    const materialProps = {
        color: hovered && !broken ? '#ffdf00' : '#d4af37', // Ouro brilhante no hover, ouro rico normal
        metalness: 1,
        roughness: hovered && !broken ? 0.1 : 0.15,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        envMapIntensity: 2,
    };

    return (
        <group
            ref={groupRef}
            {...restProps}
            onPointerOver={(e) => {
                e.stopPropagation();
                if (!broken) setHover(true);
            }}
            onPointerOut={() => setHover(false)}
            onClick={(e) => {
                e.stopPropagation();
                if (!broken) {
                    setBroken(true);
                    setHover(false);
                }
            }}
        >
            {/* Confirmation text */}
            {isConfirmed && (
                <Text
                    position={[0, 4, 0]}
                    fontSize={1}
                    color="#ffdf00"
                    anchorX="center"
                    anchorY="middle"
                    font="/fonts/inter-bold.woff"
                >
                    Confirmado
                </Text>
            )}

            {partsData.map((part, i) => (
                <mesh
                    key={part.id}
                    ref={(el) => (meshesRef.current[i] = el)}
                    position={part.pos as [number, number, number]}
                    rotation={part.rot as [number, number, number]}
                    castShadow
                    receiveShadow
                >
                    {part.type === 'cylinder' ? (
                        <cylinderGeometry args={part.args as any} />
                    ) : (
                        <boxGeometry args={part.args as any} />
                    )}
                    <meshPhysicalMaterial {...materialProps} />
                </mesh>
            ))}
        </group>
    );
}
