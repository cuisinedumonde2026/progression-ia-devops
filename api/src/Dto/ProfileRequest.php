<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class ProfileRequest
{
    public function __construct(
        #[Assert\Length(max: 80)]
        public ?string $displayName = null,

        #[Assert\Range(min: 1, max: 80)]
        public int $weeklyGoalHours = 15,
    ) {
    }
}
