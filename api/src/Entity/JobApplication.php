<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/** Candidature envoyée (suivi de la recherche d'emploi). */
#[ORM\Entity]
class JobApplication implements OwnedInterface
{
    public const STATUSES = ['to_send', 'sent', 'interview', 'offer', 'rejected'];

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 120)]
    private string $company;

    #[ORM\Column(length: 120)]
    private string $position;

    #[ORM\Column(length: 10, nullable: true, enumType: Track::class)]
    private ?Track $track = null;

    #[ORM\Column(length: 12)]
    private string $status = 'sent';

    #[ORM\Column(type: Types::DATE_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $appliedAt = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $url = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $notes = null;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $owner,
    ) {
    }

    public function getOwner(): User
    {
        return $this->owner;
    }

    public function update(string $company, string $position, ?Track $track, string $status, ?\DateTimeImmutable $appliedAt, ?string $url, ?string $notes): static
    {
        $this->company = trim($company);
        $this->position = trim($position);
        $this->track = $track;
        $this->status = $status;
        $this->appliedAt = $appliedAt;
        $this->url = $url ?: null;
        $this->notes = $notes ?: null;

        return $this;
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'company' => $this->company,
            'position' => $this->position,
            'track' => $this->track?->value,
            'status' => $this->status,
            'appliedAt' => $this->appliedAt?->format('Y-m-d'),
            'url' => $this->url,
            'notes' => $this->notes,
        ];
    }
}
